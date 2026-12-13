#!/usr/bin/env python3
"""Select offline motion presets and sound kits from frame-aligned editorial cues."""

import argparse
import fcntl
import hashlib
import json
import math
import os
import tempfile
from collections import Counter
from pathlib import Path


HISTORY_SCHEMA = 1
RECENT_EPISODES = 3


def read_object(path):
    with path.open(encoding="utf-8") as stream:
        try:
            data = json.load(stream)
        except ValueError as error:
            raise ValueError(f"Invalid JSON in {path}: {error}") from error
    if not isinstance(data, dict):
        raise ValueError(f"Expected a JSON object in {path}")
    return data


def save_object(path, data, *, create=False):
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(
        dir=path.parent, prefix=f".{path.name}.", mode="w", encoding="utf-8", delete=False
    ) as stream:
        temporary_path = Path(stream.name)
        try:
            json.dump(data, stream, ensure_ascii=False, allow_nan=False, indent=2)
            stream.write("\n")
            stream.flush()
            os.fsync(stream.fileno())
            if create:
                # Publish a complete plan without replacing a plan created concurrently.
                os.link(temporary_path, path)
            else:
                os.replace(temporary_path, path)
        finally:
            temporary_path.unlink(missing_ok=True)


def fingerprint(data):
    payload = json.dumps(data, ensure_ascii=False, allow_nan=False, sort_keys=True,
                         separators=(",", ":")).encode("utf-8")
    return hashlib.sha256(payload).hexdigest()


def is_text(value):
    return isinstance(value, str) and bool(value.strip())


def require_text(data, field, context):
    value = data.get(field)
    if not is_text(value):
        raise ValueError(f"{context}.{field} must be a nonempty string")
    return value


def require_ids(value, context):
    if not isinstance(value, list) or not all(is_text(item) for item in value):
        raise ValueError(f"{context} must be an array of nonempty strings")


def object_array(data, field):
    entries = data.get(field)
    if not isinstance(entries, list) or not all(isinstance(entry, dict) for entry in entries):
        raise ValueError(f"{field} must be an array of objects")
    return entries


def unique_entries(data, field):
    entries = object_array(data, field)
    identifiers = [require_text(entry, "id", field) for entry in entries]
    if len(set(identifiers)) != len(identifiers):
        raise ValueError(f"{field} contains duplicate IDs")
    return entries


def validate_catalog(catalog, asset_root):
    require_text(catalog, "version", "catalog")
    for motion in unique_entries(catalog, "motions"):
        context = f"Motion {motion['id']}"
        require_text(motion, "role", context)
        require_text(motion, "label", context)
        require_ids(motion.get("requires"), f"{context}.requires")

    sound_paths = {}
    for kit in unique_entries(catalog, "sound_kits"):
        context = f"Sound kit {kit['id']}"
        require_text(kit, "label", context)
        cues = kit.get("cues")
        if not isinstance(cues, dict):
            raise ValueError(f"{context}.cues must map actions to local WAV paths")
        for action, name in cues.items():
            if not is_text(action) or not is_text(name):
                raise ValueError(f"{context}.cues must map actions to local WAV paths")
            path = Path(name)
            if path.is_absolute() or ".." in path.parts or path.suffix.lower() != ".wav":
                raise ValueError(f"{context} has an invalid relative WAV path for {action}")
            sound_path = (asset_root / path).resolve()
            if not sound_path.is_relative_to(asset_root):
                raise ValueError(f"{context} points outside the catalog directory for {action}")
            sound_paths[name] = sound_path
    return sound_paths


def frame_in_bounds(frame, frame_count):
    return type(frame) is int and 0 <= frame < frame_count


def validate_brief(brief):
    for field in ("episode", "variant", "title"):
        require_text(brief, field, "brief")
    fps = brief.get("fps")
    if type(fps) not in (int, float) or not math.isfinite(fps) or fps <= 0:
        raise ValueError("brief.fps must be a positive finite number")
    frames = brief.get("frames")
    if type(frames) is not int or frames <= 0:
        raise ValueError("brief.frames must be a positive integer")

    for cue in unique_entries(brief, "cues"):
        context = f"Cue {cue['id']}"
        require_text(cue, "role", context)
        require_ids(cue.get("sources", []), f"{context}.sources")
        if not isinstance(cue.get("phrase"), str):
            raise ValueError(f"{context}.phrase must be a string")
        start, end = cue.get("frame"), cue.get("end")
        if not frame_in_bounds(start, frames) or type(end) is not int or not start < end <= frames:
            raise ValueError(f"{context} must have a valid frame and exclusive end frame")

    for sound in unique_entries(brief, "sounds"):
        context = f"Sound {sound['id']}"
        require_text(sound, "action", context)
        if not frame_in_bounds(sound.get("frame"), frames):
            raise ValueError(f"{context}.frame must be inside the video")
        if "group" in sound:
            require_text(sound, "group", context)
        if "step" in sound:
            step = sound["step"]
            if "group" not in sound or type(step) is not int or step < 0:
                raise ValueError(f"{context}.step must be a nonnegative integer in a group")


def read_history(path):
    try:
        history = read_object(path)
    except FileNotFoundError:
        return {"schema": HISTORY_SCHEMA, "runs": []}

    if type(history.get("schema")) is not int or history["schema"] != HISTORY_SCHEMA:
        raise ValueError(f"Unsupported history schema in {path}")
    for run in object_array(history, "runs"):
        require_text(run, "episode", "History run")
        require_text(run, "variant", "History run")
        require_ids(run.get("motions"), "History run motions")
        if run.get("sound_kit") is not None:
            require_text(run, "sound_kit", "History run")
    return history


def episode_usage(runs):
    return {
        "motions": {preset for run in runs for preset in run["motions"]},
        "sound_kit": {run["sound_kit"] for run in runs if run.get("sound_kit") is not None},
    }


def relevant_usage(runs, brief):
    episode, variant = brief["episode"], brief["variant"]
    by_episode = {}
    for run in reversed(runs):
        if run["episode"] == episode and run["variant"] == variant:
            continue
        # A preview and its earlier variants represent one episode in the lookback.
        by_episode.setdefault(run["episode"], run)

    previous_variant = by_episode.pop(episode, None)
    other_variants = episode_usage([previous_variant] if previous_variant else [])
    recent = [episode_usage([run]) for run in list(by_episode.values())[:RECENT_EPISODES]]
    return other_variants, recent


def select_option(options, kind, used, prior_variants, recent, seed):
    def rank(option):
        option_id = option["id"]
        ages = [index for index, usage in enumerate(recent) if option_id in usage[kind]]
        latest_age = ages[0] if ages else len(recent)
        return (
            used.get(option_id, 0),
            option_id in prior_variants[kind],
            -latest_age,
            len(ages),
            fingerprint([*seed, option_id]),
        )

    return min(options, key=rank, default=None)


def select_motions(catalog, brief, prior_variants, recent):
    used = Counter()
    selected = []
    for cue in brief["cues"]:
        available = set(cue.get("sources", []))
        options = [
            motion for motion in catalog["motions"]
            if motion["role"] == cue["role"] and available.issuperset(motion["requires"])
        ]
        seed = [brief["episode"], brief["variant"], "motion", cue["id"]]
        motion = select_option(options, "motions", used, prior_variants, recent, seed)
        if motion is None:
            selected.append({**cue, "preset": None, "label": None})
        else:
            used[motion["id"]] += 1
            selected.append({**cue, "preset": motion["id"], "label": motion["label"]})
    return selected


def group_sound_events(events):
    next_step = Counter()
    schedule = []
    for sound in sorted(events, key=lambda event: event["frame"]):
        group = sound.get("group")
        event = {**sound, "pitch_semitones": 0}
        if group is not None:
            step = sound.get("step", next_step[group])
            if step < next_step[group]:
                raise ValueError(f"Sound steps must increase in frame order for group {group}")
            next_step[group] = step + 1
            event.update(step=step, pitch_semitones=step * 2)
        schedule.append(event)
    return schedule


def select_sounds(catalog, brief, prior_variants, recent, sound_paths):
    schedule = group_sound_events(brief["sounds"])
    if not schedule:
        return None, []

    actions = {sound["action"] for sound in schedule}
    available = {
        path for path, file in sound_paths.items() if file.is_file() and file.stat().st_size > 0
    }
    options = [
        kit for kit in catalog["sound_kits"]
        if actions <= kit["cues"].keys() and all(kit["cues"][action] in available for action in actions)
    ]
    seed = [brief["episode"], brief["variant"], "sound_kit"]
    kit = select_option(options, "sound_kit", {}, prior_variants, recent, seed)
    if kit is None:
        return None, []
    return kit["id"], [{**sound, "file": kit["cues"][sound["action"]]} for sound in schedule]


def reusable_plan(path, hashes):
    try:
        existing = read_object(path)
    except FileNotFoundError:
        return False
    if any(existing.get(key) != value for key, value in hashes.items()):
        raise ValueError(f"Existing plan differs from the brief or catalog at {path}. "
                         "Use a new variant and output for the revision.")
    return True


def plan(args):
    catalog_path = args.catalog.resolve()
    brief = read_object(args.brief)
    catalog = read_object(catalog_path)
    output = args.out.resolve()
    if output in {catalog_path, args.brief.resolve(), args.history.resolve()}:
        raise ValueError("The plan output must be distinct from the input paths")

    hashes = {"brief_sha256": fingerprint(brief), "catalog_sha256": fingerprint(catalog)}
    if reusable_plan(output, hashes):
        return

    validate_brief(brief)
    sound_paths = validate_catalog(catalog, catalog_path.parent)
    history = read_history(args.history)
    prior_variants, recent = relevant_usage(history["runs"], brief)
    motions = select_motions(catalog, brief, prior_variants, recent)
    kit, sounds = select_sounds(catalog, brief, prior_variants, recent, sound_paths)
    result = {
        **{field: brief[field] for field in ("episode", "variant", "title", "fps", "frames")},
        **hashes,
        "catalog_version": catalog["version"],
        "motions": motions,
        "sound_kit": kit,
        "sounds": sounds,
    }
    try:
        save_object(output, result, create=True)
    except FileExistsError:
        if not reusable_plan(output, hashes):
            raise


def fingerprint_video(path):
    if not path.is_file():
        raise ValueError(f"Expected a rendered video file at {path}")
    digest = hashlib.sha256()
    with path.open("rb") as video:
        chunk = video.read(1024 * 1024)
        if not chunk:
            raise ValueError(f"Rendered video is empty at {path}")
        while chunk:
            digest.update(chunk)
            chunk = video.read(1024 * 1024)
    return digest.hexdigest()


def record(args):
    approved_plan = read_object(args.plan)
    episode = require_text(approved_plan, "episode", "Plan")
    variant = require_text(approved_plan, "variant", "Plan")
    preset_ids = []
    for motion in object_array(approved_plan, "motions"):
        preset = motion["preset"] if "preset" in motion else require_text(motion, "preset", "Plan motion")
        if preset is not None:
            preset_ids.append(require_text(motion, "preset", "Plan motion"))
    kit = approved_plan.get("sound_kit")
    if kit is not None:
        require_text(approved_plan, "sound_kit", "Plan")

    video_path = args.video.resolve()
    history_path = args.history.resolve()
    if history_path in {video_path, args.plan.resolve()}:
        raise ValueError("The history path must be distinct from the plan and rendered video")
    run = {
        "episode": episode,
        "variant": variant,
        "motions": list(dict.fromkeys(preset_ids)),
        "sound_kit": kit,
        "video": str(video_path),
        "sha256": fingerprint_video(video_path),
    }

    history_path.parent.mkdir(parents=True, exist_ok=True)
    lock_path = history_path.with_name(f"{history_path.name}.lock")
    with lock_path.open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        history = read_history(history_path)
        matched = [
            existing for existing in history["runs"]
            if (existing["episode"], existing["variant"]) == (episode, variant)
        ]
        if matched == [run]:
            return
        history["runs"] = [existing for existing in history["runs"] if existing not in matched]
        history["runs"].append(run)
        save_object(history_path, history)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    plan_command = commands.add_parser("plan", help="Choose motion and sound by brief")
    for option in ("--catalog", "--brief", "--history", "--out"):
        plan_command.add_argument(option, type=Path, required=True)
    plan_command.set_defaults(run=plan)
    record_command = commands.add_parser("record", help="Record a render after editorial QA")
    for option in ("--plan", "--history", "--video"):
        record_command.add_argument(option, type=Path, required=True)
    record_command.set_defaults(run=record)
    args = parser.parse_args()
    try:
        args.run(args)
    except (OSError, ValueError) as error:
        parser.exit(2, f"{parser.prog}: {error}\n")


if __name__ == "__main__":
    main()
