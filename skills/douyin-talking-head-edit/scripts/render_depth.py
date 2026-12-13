"""Render a local depth shot from verified stills on the edit's frame clock."""

import argparse
from dataclasses import dataclass
from fractions import Fraction
import json
from math import cos, radians, sin
from pathlib import Path
import sys

import bpy


CAMERA_Z = 9.75
LENS_MM = 47
SENSOR_MM = 36


@dataclass(frozen=True)
class Plate:
    file: Path
    box: tuple


def checked_int(data, name, minimum=0):
    value = data[name]
    if type(value) is not int or value < minimum:
        raise ValueError(f"{name} must be an integer ≥ {minimum}")
    return value


def plate(data, base, width, height):
    file = (base / data["image"]).resolve()
    if not file.is_file():
        raise ValueError(f"Can't read source image at {file}")
    x, y, w, h = data["box"]
    if w <= 0 or h <= 0 or x < 0 or y < 0 or x + w > width or y + h > height:
        raise ValueError(f"Plate box lies outside the composition: {file.name}")
    return Plate(file, (x, y, w, h))


def read_shot(path):
    source = json.loads(path.read_text())
    kind = source["kind"]
    if kind not in ("window_switch", "quote_steps"):
        raise ValueError("kind must be window_switch or quote_steps")
    width = checked_int(source, "width", 2)
    height = checked_int(source, "height", 2)
    fps = Fraction(str(source["fps"]))
    if fps <= 0:
        raise ValueError("fps must be a positive number or an exact fraction")
    start = checked_int(source, "start")
    end = checked_int(source, "end", start + 1)
    read_until = checked_int(source, "read_until", start + 1)
    if read_until > end:
        raise ValueError("read_until must be inside the shot or at its exclusive end")

    rear = plate(source["source"], path.parent, width, height)
    entries = [source["after"]] if kind == "window_switch" else source["steps"]
    if not entries:
        raise ValueError("The shot needs at least one foreground plate")
    fronts = []
    previous = start - 1
    for item in entries:
        reveal = checked_int(item, "frame", previous + 1)
        settled = checked_int(item, "settled", reveal)
        if settled >= read_until:
            raise ValueError("Each plate must settle before the end of its reading interval")
        fronts.append((plate(item, path.parent, width, height), reveal, settled))
        previous = reveal

    color = source.get("background", "#151624")
    if len(color) != 7 or color[0] != "#":
        raise ValueError("background must be a six-digit hex color")
    red, green, blue = [int(color[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    color = tuple(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4
                  for c in (red, green, blue))
    return kind, width, height, fps, start, end, rear, fronts, color


def ease_at(frame, start, end):
    if start == end:
        return float(frame >= start)
    t = max(0.0, min(1.0, (frame - start) / (end - start)))
    return t * t * (3 - 2 * t)


def lerp(a, b, t):
    return a + (b - a) * t


def build_scene(width, height, fps, frames, background):
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)

    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    scene.eevee.taa_render_samples = 16
    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.render.resolution_percentage = 100
    scene.render.fps = max(1, round(fps))
    scene.render.fps_base = float(scene.render.fps / fps)
    scene.render.film_transparent = False
    scene.render.image_settings.file_format = "JPEG"
    scene.render.image_settings.quality = 96
    scene.render.image_settings.color_mode = "RGB"
    scene.render.use_file_extension = True
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "None"
    scene.frame_start = 1
    scene.frame_end = frames

    world = bpy.data.worlds.new("Software tutorial background")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = (*background, 1)
    scene.world = world

    bpy.ops.object.camera_add(location=(0, 0, CAMERA_Z))
    camera = bpy.context.object
    camera.data.sensor_fit = "HORIZONTAL"
    camera.data.sensor_width = SENSOR_MM
    camera.data.lens = LENS_MM
    camera.data.dof.use_dof = True
    camera.data.dof.aperture_fstop = 1.4
    camera.data.dof.aperture_blades = 7
    scene.camera = camera
    return scene, camera


def emission_material(name, color=None, image=None):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    nodes = material.node_tree.nodes
    links = material.node_tree.links
    nodes.clear()
    output = nodes.new("ShaderNodeOutputMaterial")
    emission = nodes.new("ShaderNodeEmission")
    emission.inputs["Strength"].default_value = 1
    if image is None:
        emission.inputs["Color"].default_value = color
    else:
        texture = nodes.new("ShaderNodeTexImage")
        texture.image = image
        texture.extension = "EXTEND"
        links.new(texture.outputs["Color"], emission.inputs["Color"])
    links.new(emission.outputs[0], output.inputs["Surface"])
    return material, emission.inputs["Strength"]


def rim(width, height, z):
    radius = min(width, height) * .075
    points = []
    for angle, cx, cy in ((0, width / 2 - radius, height / 2 - radius),
                          (90, -width / 2 + radius, height / 2 - radius),
                          (180, -width / 2 + radius, -height / 2 + radius),
                          (270, width / 2 - radius, -height / 2 + radius)):
        for step in range(6):
            t = radians(angle + step * 18)
            points.append((cx + radius * cos(t), cy + radius * sin(t), z))
    return points


def make_plate(source, at_z, focal_px, edge):
    image = bpy.data.images.load(str(source.file), check_existing=True)
    image_width, image_height = image.size
    x, y, max_width, max_height = source.box
    fit = min(max_width / image_width, max_height / image_height)
    distance_per_px = (CAMERA_Z - at_z) / focal_px
    width = image_width * fit * distance_per_px
    height = image_height * fit * distance_per_px

    depth = min(.12, height * .12)
    front = rim(width, height, 0)
    n = len(front)
    vertices = rim(width, height, -depth) + front
    sides = [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    mesh = bpy.data.meshes.new(source.file.stem)
    mesh.from_pydata(vertices, [], [list(reversed(range(n))), *sides, list(range(n, 2 * n))])
    mesh.update()
    obj = bpy.data.objects.new(source.file.stem, mesh)
    bpy.context.collection.objects.link(obj)
    face, strength = emission_material(source.file.name, image=image)
    mesh.materials.append(edge)
    mesh.materials.append(face)
    mesh.polygons[-1].material_index = 1
    uv = mesh.uv_layers.new(name="Screen image").data
    for loop in mesh.polygons[-1].loop_indices:
        vx, vy, _ = vertices[mesh.loops[loop].vertex_index]
        uv[loop].uv = (vx / width + .5, vy / height + .5)
    return obj, strength, (x + max_width / 2, y + max_height / 2)


def key_plate(obj, center, depth, angle, zoom, visible, local_frame, width, height, focal_px):
    x, y = center
    factor = (CAMERA_Z - depth) / focal_px
    obj.location = ((x - width / 2) * factor, (height / 2 - y) * factor, depth)
    obj.rotation_euler = tuple(map(radians, angle))
    obj.scale = (zoom,) * 3
    obj.hide_render = not visible
    for property_name in ("location", "rotation_euler", "scale", "hide_render"):
        obj.keyframe_insert(property_name, frame=local_frame)


def animate_shot(kind, width, height, start, end, source, entries, camera):
    is_switch = kind == "window_switch"
    focal_px = width * LENS_MM / SENSOR_MM
    edge, _ = emission_material("Plate edges", color=(.14, .13, .23, 1))
    rear, rear_light, (x, y) = make_plate(source, 0, focal_px, edge)
    fore_depth = 1.04
    entry_depth = .80 if is_switch else .92
    fronts = [(make_plate(item, fore_depth, focal_px, edge), appear, steady)
              for item, appear, steady in entries]
    first_reveal, first_settle = entries[0][1:]
    rear_start = start if is_switch else first_reveal
    for frame in range(start, end):
        local = frame - start + 1
        p = ease_at(frame, rear_start, first_settle)
        rear_angle = (-62 * p, -8 * p, 4 * p) if is_switch else (-7 * p, 9 * p, 4 * p)
        rear_position = (x + width * .065 * p, y - height * .084 * p)
        key_plate(rear, rear_position, -1.6 * p, rear_angle, 1 - .10 * p,
                  True, local, width, height, focal_px)
        rear_light.default_value = 1 - .31 * p
        rear_light.keyframe_insert("default_value", frame=local)

        for (obj, _, center), appear, steady in fronts:
            q = ease_at(frame, appear, steady)
            cx, cy = center
            position = (cx + width * .037 * (1 - q), cy + height * .03 * (1 - q))
            angle = ((53 if is_switch else 9) * (1 - q),
                     (-13 if is_switch else -8) * (1 - q), -3 * (1 - q))
            key_plate(obj, position, lerp(entry_depth, fore_depth, q), angle, lerp(.71, 1, q),
                      frame >= appear, local, width, height, focal_px)

        camera.data.dof.focus_distance = CAMERA_Z - fore_depth * ease_at(
            frame, first_reveal, first_settle
        )
        camera.data.keyframe_insert("dof.focus_distance", frame=local)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("manifest", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--preview", type=int, nargs="+", metavar="FRAME",
                        help="Render specific global frames instead of the entire shot.")
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:])
    try:
        kind, width, height, fps, start, end, rear, fronts, color = read_shot(
            args.manifest.resolve()
        )
        if args.preview and any(not start <= frame < end for frame in args.preview):
            raise ValueError("Preview frames must be in [start, end)")
        output = args.output.resolve()
        output.mkdir(parents=True, exist_ok=False)
    except (KeyError, OSError, TypeError, ValueError, ZeroDivisionError) as error:
        parser.error(str(error))

    scene, camera = build_scene(width, height, fps, end - start, color)
    animate_shot(kind, width, height, start, end, rear, fronts, camera)
    if args.preview:
        for global_frame in sorted(set(args.preview)):
            scene.frame_set(global_frame - start + 1)
            scene.render.filepath = str(output / f"global-{global_frame:06d}.jpg")
            bpy.ops.render.render(write_still=True)
    else:
        scene.render.filepath = str(output / "frame-")
        bpy.ops.render.render(animation=True)
    print(f"Depth shot {kind}: [{start}, {end}), {width}×{height} at {fps} fps")


if __name__ == "__main__":
    main()
