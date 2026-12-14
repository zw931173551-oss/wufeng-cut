// Local: support classic JSX mode.
import React from 'react';
import type {ReactNode} from "react";

// Reference-based vector thumbnails; numeric labels are example data.
export const DEFAULT_TITLES = ["每个数字都需要参照", "离目标还差多少", "改过之后差了多少", "用分布看清主流区间", "钱主要从哪来", "分出一眼看懂的组成", "前 3 项占了八成", "找那个不合群的点", "入门款 vs 进阶款", "换一列排名次全换", "100 到 120，谁在推", "从哪来，又到哪去", "这段增长干了什么", "趋势转折的那一天", "年初到年底，谁上谁下", "总量和结构一起看", "100 个人里几个买单", "体量差大，用面积", "一年的节奏，拉近看峰值", "一周量级大看板"] as const;

export const DEFAULT_CHART_ART: readonly ReactNode[] = [
  // 01 每个数字都需要参照
  <>
    <rect x="14" y="39" width="84" height="46" rx="2" fill="#26282e" opacity="1" />
    <text x="21" y="54" fill="#e6ddd1" fontSize="13" fontWeight="730" textAnchor="start">{"5,000"}</text>
    <path d="M21 74 Q39 76 90 60" fill="none" stroke="#efab54" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="1" />
    <text x="82" y="52" fill="#efab54" fontSize="6" fontWeight="600" textAnchor="end">{"+8%"}</text>
    <rect x="104" y="39" width="84" height="46" rx="2" fill="#26282e" opacity="1" />
    <text x="111" y="54" fill="#e6ddd1" fontSize="13" fontWeight="730" textAnchor="start">{"12 万"}</text>
    <path d="M111 74 Q129 76 180 60" fill="none" stroke="#efab54" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="1" />
    <text x="172" y="52" fill="#efab54" fontSize="6" fontWeight="600" textAnchor="end">{"+5%"}</text>
    <rect x="14" y="90" width="84" height="46" rx="2" fill="#26282e" opacity="1" />
    <text x="21" y="105" fill="#e6ddd1" fontSize="13" fontWeight="730" textAnchor="start">{"4.8 万"}</text>
    <path d="M21 125 Q39 114 90 132" fill="none" stroke="#d37775" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="1" />
    <text x="82" y="103" fill="#d37775" fontSize="6" fontWeight="600" textAnchor="end">{"−3%"}</text>
  </>,
  // 02 离目标还差多少
  <>
    <text x="14" y="60" fill="#e6ddd1" fontSize="9" fontWeight="440" textAnchor="start">{"品牌"}</text>
    <rect x="50" y="53" width="79" height="6" rx="2" fill="#27292c" opacity="1" />
    <rect x="50" y="53" width="59" height="6" rx="2" fill="#b5b6ba" opacity="1" />
    <line x1="117" y1="47" x2="117" y2="65" stroke="#ccc1b9" strokeWidth="1" opacity="1" />
    <text x="137" y="60" fill="#e6ddd1" fontSize="12" fontWeight="750" textAnchor="start">{"83"}</text>
    <text x="176" y="59" fill="#d37775" fontSize="7.2" fontWeight="630" textAnchor="middle">{"−17.0%"}</text>
    <text x="14" y="84" fill="#e6ddd1" fontSize="9" fontWeight="440" textAnchor="start">{"渠道"}</text>
    <rect x="50" y="77" width="79" height="6" rx="2" fill="#27292c" opacity="1" />
    <rect x="50" y="77" width="45" height="6" rx="2" fill="#b5b6ba" opacity="1" />
    <line x1="117" y1="71" x2="117" y2="89" stroke="#ccc1b9" strokeWidth="1" opacity="1" />
    <text x="137" y="84" fill="#e6ddd1" fontSize="12" fontWeight="750" textAnchor="start">{"75"}</text>
    <text x="176" y="83" fill="#d37775" fontSize="7.2" fontWeight="630" textAnchor="middle">{"−25.0%"}</text>
    <text x="14" y="108" fill="#e6ddd1" fontSize="9" fontWeight="440" textAnchor="start">{"增长"}</text>
    <rect x="50" y="101" width="79" height="6" rx="2" fill="#27292c" opacity="1" />
    <rect x="50" y="101" width="78" height="6" rx="2" fill="#efab54" opacity="1" />
    <line x1="117" y1="95" x2="117" y2="113" stroke="#ccc1b9" strokeWidth="1" opacity="1" />
    <text x="137" y="108" fill="#e6ddd1" fontSize="12" fontWeight="750" textAnchor="start">{"133"}</text>
    <text x="176" y="107" fill="#56bf95" fontSize="7.2" fontWeight="630" textAnchor="middle">{"+33.0%"}</text>
  </>,
  // 03 改过之后差了多少
  <>
    <line x1="15" y1="43" x2="183" y2="43" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <line x1="15" y1="70" x2="183" y2="70" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <line x1="15" y1="97" x2="183" y2="97" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <line x1="15" y1="124" x2="183" y2="124" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <rect x="12" y="42" width="180" height="17" rx="2" fill="#49392a" opacity="0.6" />
    <text x="16" y="54" fill="#efab54" fontSize="8" fontWeight="440" textAnchor="start">{"重点"}</text>
    <line x1="63" y1="51" x2="170" y2="51" stroke="#404548" strokeWidth="1" opacity="1" />
    <line x1="78" y1="51" x2="130" y2="51" stroke="#56bf95" strokeWidth="2" opacity="1" />
    <circle cx="119" cy="51" r="3" fill="#56bf95" opacity="1" />
    <text x="153" y="54" fill="#56bf95" fontSize="7" fontWeight="630" textAnchor="start">{"+3.6"}</text>
    <text x="16" y="74" fill="#92929d" fontSize="8" fontWeight="440" textAnchor="start">{"调整"}</text>
    <line x1="63" y1="71" x2="170" y2="71" stroke="#404548" strokeWidth="1" opacity="1" />
    <line x1="88" y1="71" x2="122" y2="71" stroke="#56bf95" strokeWidth="2" opacity="1" />
    <circle cx="111" cy="71" r="3" fill="#56bf95" opacity="1" />
    <text x="153" y="74" fill="#56bf95" fontSize="7" fontWeight="630" textAnchor="start">{"+2.8"}</text>
    <text x="16" y="94" fill="#92929d" fontSize="8" fontWeight="440" textAnchor="start">{"结果"}</text>
    <line x1="63" y1="91" x2="170" y2="91" stroke="#404548" strokeWidth="1" opacity="1" />
    <line x1="98" y1="91" x2="114" y2="91" stroke="#56bf95" strokeWidth="2" opacity="1" />
    <circle cx="103" cy="91" r="3" fill="#56bf95" opacity="1" />
    <text x="153" y="94" fill="#56bf95" fontSize="7" fontWeight="630" textAnchor="start">{"+1.2"}</text>
  </>,
  // 04 用分布看清主流区间
  <>
    <line x1="24" y1="44" x2="182" y2="44" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <line x1="24" y1="63" x2="182" y2="63" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <line x1="24" y1="82" x2="182" y2="82" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <line x1="24" y1="101" x2="182" y2="101" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <line x1="24" y1="120" x2="182" y2="120" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <rect x="23" y="116" width="7" height="3" rx="1" fill="#a4937f" opacity="0.88" />
    <rect x="32" y="113" width="7" height="6" rx="1" fill="#d2cac0" opacity="0.88" />
    <rect x="41" y="108" width="7" height="11" rx="1" fill="#d2cac0" opacity="0.88" />
    <rect x="50" y="101" width="7" height="18" rx="1" fill="#a4937f" opacity="0.88" />
    <rect x="59" y="96" width="7" height="23" rx="1" fill="#d2cac0" opacity="0.88" />
    <rect x="68" y="88" width="7" height="31" rx="1" fill="#d2cac0" opacity="0.88" />
    <rect x="77" y="80" width="7" height="39" rx="1" fill="#a4937f" opacity="0.88" />
    <rect x="86" y="74" width="7" height="45" rx="1" fill="#d2cac0" opacity="0.88" />
    <rect x="95" y="72" width="7" height="47" rx="1" fill="#d2cac0" opacity="0.88" />
    <rect x="104" y="76" width="7" height="43" rx="1" fill="#a4937f" opacity="0.88" />
    <rect x="113" y="86" width="7" height="33" rx="1" fill="#d2cac0" opacity="0.88" />
    <rect x="122" y="94" width="7" height="25" rx="1" fill="#d2cac0" opacity="0.88" />
    <rect x="131" y="101" width="7" height="18" rx="1" fill="#a4937f" opacity="0.88" />
    <rect x="140" y="108" width="7" height="11" rx="1" fill="#d2cac0" opacity="0.88" />
    <rect x="149" y="113" width="7" height="6" rx="1" fill="#d2cac0" opacity="0.88" />
    <rect x="158" y="115" width="7" height="4" rx="1" fill="#a4937f" opacity="0.88" />
    <rect x="167" y="117" width="7" height="2" rx="1" fill="#d2cac0" opacity="0.88" />
    <path d="M22 119 C55 114 74 68 101 70 S146 110 176 120" fill="none" stroke="#efab54" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="1" />
    <rect x="149" y="84" width="35" height="12" rx="2" fill="#b97639" opacity="1" />
    <text x="166" y="93" fill="#e6ddd1" fontSize="7" fontWeight="620" textAnchor="middle">{"500"}</text>
    <text x="24" y="133" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"01"}</text>
    <text x="50" y="133" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"02"}</text>
    <text x="76" y="133" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"03"}</text>
    <text x="102" y="133" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"04"}</text>
    <text x="128" y="133" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"05"}</text>
    <text x="154" y="133" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"06"}</text>
    <text x="180" y="133" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"07"}</text>
  </>,
  // 05 钱主要从哪来
  <>
    <path d="M56 55 A31 31 0 1 1 48.378 116.048" fill="none" stroke="#bd9359" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" opacity="1" />
    <path d="M45.708 115.242 A31 31 0 0 1 34.128 64.031" fill="none" stroke="#856642" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" opacity="1" />
    <path d="M36.191 62.154 A31 31 0 0 1 54.662 55.029" fill="none" stroke="#514638" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" opacity="1" />
    <text x="56" y="80" fill="#92929d" fontSize="7" fontWeight="480" textAnchor="middle">{"占比"}</text>
    <text x="56" y="96" fill="#f5eee1" fontSize="20" fontWeight="760" textAnchor="middle">{"15."}</text>
    <circle cx="108" cy="69" r="3" fill="#b9966e" opacity="1" />
    <text x="116" y="71" fill="#92929d" fontSize="8" fontWeight="440" textAnchor="start">{"渠道"}</text>
    <text x="186" y="71" fill="#92929d" fontSize="8" fontWeight="550" textAnchor="end">{"55%"}</text>
    <circle cx="108" cy="84" r="3" fill="#806c54" opacity="1" />
    <text x="116" y="86" fill="#92929d" fontSize="8" fontWeight="440" textAnchor="start">{"直销"}</text>
    <text x="186" y="86" fill="#92929d" fontSize="8" fontWeight="550" textAnchor="end">{"30%"}</text>
    <circle cx="108" cy="99" r="3" fill="#efab54" opacity="1" />
    <text x="116" y="101" fill="#92929d" fontSize="8" fontWeight="440" textAnchor="start">{"零售"}</text>
    <text x="186" y="101" fill="#efab54" fontSize="8" fontWeight="550" textAnchor="end">{"15%"}</text>
  </>,
  // 06 分出一眼看懂的组成
  <>
    <rect x="13" y="41" width="94" height="58" rx="1" fill="#f6b765" opacity="1" />
    <text x="18" y="52" fill="#e6ddd1" fontSize="11" fontWeight="700" textAnchor="start">{"32%"}</text>
    <rect x="13" y="101" width="94" height="35" rx="1" fill="#554432" opacity="1" />
    <text x="18" y="112" fill="#e6ddd1" fontSize="7" fontWeight="700" textAnchor="start">{"23%"}</text>
    <rect x="109" y="41" width="48" height="48" rx="1" fill="#44372c" opacity="1" />
    <text x="114" y="52" fill="#e6ddd1" fontSize="7" fontWeight="700" textAnchor="start">{"14%"}</text>
    <rect x="159" y="41" width="34" height="48" rx="1" fill="#584634" opacity="1" />
    <text x="164" y="52" fill="#e6ddd1" fontSize="7" fontWeight="700" textAnchor="start">{"12%"}</text>
    <rect x="109" y="91" width="48" height="27" rx="1" fill="#554432" opacity="1" />
    <text x="114" y="102" fill="#e6ddd1" fontSize="7" fontWeight="700" textAnchor="start">{"7%"}</text>
    <rect x="159" y="91" width="34" height="27" rx="1" fill="#44372c" opacity="1" />
    <text x="164" y="102" fill="#e6ddd1" fontSize="7" fontWeight="700" textAnchor="start">{"5%"}</text>
    <rect x="109" y="120" width="48" height="16" rx="1" fill="#584634" opacity="1" />
    <text x="114" y="131" fill="#e6ddd1" fontSize="7" fontWeight="700" textAnchor="start">{"4%"}</text>
    <rect x="159" y="120" width="34" height="16" rx="1" fill="#554432" opacity="1" />
    <text x="164" y="131" fill="#e6ddd1" fontSize="7" fontWeight="700" textAnchor="start">{"3%"}</text>
  </>,
  // 07 前 3 项占了八成
  <>
    <line x1="24" y1="44" x2="182" y2="44" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <line x1="24" y1="63" x2="182" y2="63" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <line x1="24" y1="82" x2="182" y2="82" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <line x1="24" y1="101" x2="182" y2="101" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <line x1="24" y1="120" x2="182" y2="120" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <rect x="20" y="59" width="9" height="62" rx="1" fill="#efab54" opacity="0.9" />
    <rect x="34" y="78" width="9" height="43" rx="1" fill="#efab54" opacity="0.9" />
    <rect x="48" y="90" width="9" height="31" rx="1" fill="#efab54" opacity="0.9" />
    <rect x="62" y="112" width="9" height="9" rx="1" fill="#806f58" opacity="0.9" />
    <rect x="76" y="114" width="9" height="7" rx="1" fill="#806f58" opacity="0.9" />
    <rect x="90" y="115" width="9" height="6" rx="1" fill="#806f58" opacity="0.9" />
    <rect x="104" y="116" width="9" height="5" rx="1" fill="#806f58" opacity="0.9" />
    <rect x="118" y="117" width="9" height="4" rx="1" fill="#806f58" opacity="0.9" />
    <rect x="132" y="118" width="9" height="3" rx="1" fill="#806f58" opacity="0.9" />
    <rect x="146" y="119" width="9" height="2" rx="1" fill="#806f58" opacity="0.9" />
    <rect x="160" y="120" width="9" height="1" rx="1" fill="#806f58" opacity="0.9" />
    <rect x="174" y="120" width="9" height="1" rx="1" fill="#806f58" opacity="0.9" />
    <path d="M24 110 Q39 63 63 56 T112 46 T175 45" fill="none" stroke="#ded0c0" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" opacity="1" />
    <text x="24" y="133" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"01"}</text>
    <text x="50" y="133" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"02"}</text>
    <text x="76" y="133" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"03"}</text>
    <text x="102" y="133" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"04"}</text>
    <text x="128" y="133" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"05"}</text>
    <text x="154" y="133" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"06"}</text>
    <text x="180" y="133" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"07"}</text>
    <circle cx="16" cy="145" r="2.7" fill="#efab54" opacity="1" />
    <text x="22" y="147" fill="#92929d" fontSize="6.4" fontWeight="440" textAnchor="start">{"最近一期"}</text>
    <circle cx="67" cy="145" r="2.7" fill="#a7a9ae" opacity="1" />
    <text x="73" y="147" fill="#92929d" fontSize="6.4" fontWeight="440" textAnchor="start">{"对照数据"}</text>
    <circle cx="118" cy="145" r="2.7" fill="#a7a9ae" opacity="1" />
    <text x="124" y="147" fill="#92929d" fontSize="6.4" fontWeight="440" textAnchor="start">{"本期结果"}</text>
  </>,
  // 08 找那个不合群的点
  <>
    <line x1="24" y1="44" x2="182" y2="44" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <line x1="24" y1="63" x2="182" y2="63" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <line x1="24" y1="82" x2="182" y2="82" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <line x1="24" y1="101" x2="182" y2="101" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <line x1="24" y1="120" x2="182" y2="120" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <circle cx="29" cy="111" r="2.2" fill="#e6ddd1" opacity="0.75" />
    <circle cx="39" cy="116.05751831579728" r="1.5" fill="#efab54" opacity="0.75" />
    <circle cx="41" cy="103.45900880562263" r="1.5" fill="#efab54" opacity="0.75" />
    <circle cx="51" cy="102.94250681818168" r="1.5" fill="#e6ddd1" opacity="0.75" />
    <circle cx="53" cy="111.81432333850093" r="2.2" fill="#efab54" opacity="0.75" />
    <circle cx="63" cy="102.17971253143915" r="1.5" fill="#efab54" opacity="0.75" />
    <circle cx="65" cy="95.82071852484289" r="1.5" fill="#e6ddd1" opacity="0.75" />
    <circle cx="75" cy="105.72664955446106" r="1.5" fill="#efab54" opacity="0.75" />
    <circle cx="77" cy="101.22688692934116" r="2.2" fill="#efab54" opacity="0.75" />
    <circle cx="87" cy="90.3200053851175" r="1.5" fill="#e6ddd1" opacity="0.75" />
    <circle cx="89" cy="98.20320450173926" r="1.5" fill="#efab54" opacity="0.75" />
    <circle cx="99" cy="99.63548345105379" r="1.5" fill="#efab54" opacity="0.75" />
    <circle cx="101" cy="86.6920419092158" r="2.2" fill="#e6ddd1" opacity="0.75" />
    <circle cx="111" cy="90.03681603686638" r="1.5" fill="#efab54" opacity="0.75" />
    <circle cx="113" cy="96.61129603729722" r="1.5" fill="#efab54" opacity="0.75" />
    <circle cx="123" cy="84.687474892856" r="1.5" fill="#e6ddd1" opacity="0.75" />
    <circle cx="125" cy="82.19232244283897" r="2.2" fill="#efab54" opacity="0.75" />
    <circle cx="135" cy="91.74343972846474" r="1.5" fill="#efab54" opacity="0.75" />
    <circle cx="137" cy="83.62263434422667" r="1.5" fill="#e6ddd1" opacity="0.75" />
    <circle cx="147" cy="75.54844357766495" r="1.5" fill="#efab54" opacity="0.75" />
    <circle cx="149" cy="85.11427713061407" r="2.2" fill="#efab54" opacity="0.75" />
    <path d="M26 116 L169 67" fill="none" stroke="#a89682" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="1" />
    <circle cx="70" cy="56" r="3.4" fill="#d37775" opacity="1" />
    <text x="77" y="58" fill="#d37775" fontSize="7.5" fontWeight="440" textAnchor="start">{"异常点"}</text>
    <text x="24" y="133" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"01"}</text>
    <text x="50" y="133" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"02"}</text>
    <text x="76" y="133" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"03"}</text>
    <text x="102" y="133" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"04"}</text>
    <text x="128" y="133" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"05"}</text>
    <text x="154" y="133" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"06"}</text>
    <text x="180" y="133" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"07"}</text>
  </>,
  // 09 入门款 vs 进阶款
  <>
    <line x1="101" y1="73" x2="114.315" y2="82.674" stroke="#63616a" strokeWidth="0.9" opacity="0.63" />
    <line x1="114.315" y1="82.674" x2="109.229" y2="98.326" stroke="#63616a" strokeWidth="0.9" opacity="0.63" />
    <line x1="109.229" y1="98.326" x2="92.771" y2="98.326" stroke="#63616a" strokeWidth="0.9" opacity="0.63" />
    <line x1="92.771" y1="98.326" x2="87.685" y2="82.674" stroke="#63616a" strokeWidth="0.9" opacity="0.63" />
    <line x1="87.685" y1="82.674" x2="101" y2="73" stroke="#63616a" strokeWidth="0.9" opacity="0.63" />
    <line x1="101" y1="60" x2="126.679" y2="78.657" stroke="#63616a" strokeWidth="0.9" opacity="0.63" />
    <line x1="126.679" y1="78.657" x2="116.87" y2="108.843" stroke="#63616a" strokeWidth="0.9" opacity="0.63" />
    <line x1="116.87" y1="108.843" x2="85.13" y2="108.843" stroke="#63616a" strokeWidth="0.9" opacity="0.63" />
    <line x1="85.13" y1="108.843" x2="75.321" y2="78.657" stroke="#63616a" strokeWidth="0.9" opacity="0.63" />
    <line x1="75.321" y1="78.657" x2="101" y2="60" stroke="#63616a" strokeWidth="0.9" opacity="0.63" />
    <line x1="101" y1="47" x2="139.042" y2="74.639" stroke="#63616a" strokeWidth="0.9" opacity="0.63" />
    <line x1="139.042" y1="74.639" x2="124.511" y2="119.361" stroke="#63616a" strokeWidth="0.9" opacity="0.63" />
    <line x1="124.511" y1="119.361" x2="77.489" y2="119.361" stroke="#63616a" strokeWidth="0.9" opacity="0.63" />
    <line x1="77.489" y1="119.361" x2="62.958" y2="74.639" stroke="#63616a" strokeWidth="0.9" opacity="0.63" />
    <line x1="62.958" y1="74.639" x2="101" y2="47" stroke="#63616a" strokeWidth="0.9" opacity="0.63" />
    <line x1="101" y1="87" x2="101" y2="47" stroke="#68616a" strokeWidth="0.8" opacity="0.66" />
    <text x="101" y="36" fill="#92929d" fontSize="6.2" fontWeight="500" textAnchor="middle">{"速度"}</text>
    <line x1="101" y1="87" x2="139.042" y2="74.639" stroke="#68616a" strokeWidth="0.8" opacity="0.66" />
    <text x="150.455" y="71.931" fill="#92929d" fontSize="6.2" fontWeight="500" textAnchor="middle">{"成本"}</text>
    <line x1="101" y1="87" x2="124.511" y2="119.361" stroke="#68616a" strokeWidth="0.8" opacity="0.66" />
    <text x="131.565" y="130.069" fill="#92929d" fontSize="6.2" fontWeight="500" textAnchor="middle">{"效果"}</text>
    <line x1="101" y1="87" x2="77.489" y2="119.361" stroke="#68616a" strokeWidth="0.8" opacity="0.66" />
    <text x="70.435" y="130.069" fill="#92929d" fontSize="6.2" fontWeight="500" textAnchor="middle">{"门槛"}</text>
    <line x1="101" y1="87" x2="62.958" y2="74.639" stroke="#68616a" strokeWidth="0.8" opacity="0.66" />
    <text x="51.545" y="71.931" fill="#92929d" fontSize="6.2" fontWeight="500" textAnchor="middle">{"质量"}</text>
    <path d="M101 47 L131.053 77.235 L121.455 115.154 L87.363 105.769 L75.131 78.595 Z" fill="#8c6b48" stroke="#efab54" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
  </>,
  // 10 换一列排名次全换
  <>
    <rect x="102" y="39" width="45" height="96" rx="2" fill="#4b3d29" opacity="0.69" />
    <line x1="16" y1="50" x2="185" y2="50" stroke="#55545b" strokeWidth="0.6" opacity="0.48" />
    <text x="19" y="47" fill="#e6ddd1" fontSize="7.5" fontWeight="620" textAnchor="start">{"项目"}</text>
    <text x="62" y="47" fill="#e6ddd1" fontSize="7.5" fontWeight="620" textAnchor="start">{"当月"}</text>
    <text x="105" y="47" fill="#efab54" fontSize="7.5" fontWeight="620" textAnchor="start">{"变化"}</text>
    <text x="148" y="47" fill="#e6ddd1" fontSize="7.5" fontWeight="620" textAnchor="start">{"排名"}</text>
    <line x1="16" y1="62" x2="185" y2="62" stroke="#55545b" strokeWidth="0.6" opacity="0.48" />
    <text x="19" y="59" fill="#92929d" fontSize="7.5" fontWeight="470" textAnchor="start">{"品类 A"}</text>
    <text x="62" y="59" fill="#92929d" fontSize="7.5" fontWeight="470" textAnchor="start">{"121"}</text>
    <text x="105" y="59" fill="#efab54" fontSize="7.5" fontWeight="470" textAnchor="start">{"43%"}</text>
    <text x="148" y="59" fill="#92929d" fontSize="7.5" fontWeight="470" textAnchor="start">{"01"}</text>
    <line x1="16" y1="74" x2="185" y2="74" stroke="#55545b" strokeWidth="0.6" opacity="0.48" />
    <text x="19" y="71" fill="#92929d" fontSize="7.5" fontWeight="470" textAnchor="start">{"品类 B"}</text>
    <text x="62" y="71" fill="#92929d" fontSize="7.5" fontWeight="470" textAnchor="start">{"98"}</text>
    <text x="105" y="71" fill="#efab54" fontSize="7.5" fontWeight="470" textAnchor="start">{"31%"}</text>
    <text x="148" y="71" fill="#92929d" fontSize="7.5" fontWeight="470" textAnchor="start">{"02"}</text>
    <line x1="16" y1="86" x2="185" y2="86" stroke="#55545b" strokeWidth="0.6" opacity="0.48" />
    <text x="19" y="83" fill="#92929d" fontSize="7.5" fontWeight="470" textAnchor="start">{"品类 C"}</text>
    <text x="62" y="83" fill="#92929d" fontSize="7.5" fontWeight="470" textAnchor="start">{"72"}</text>
    <text x="105" y="83" fill="#efab54" fontSize="7.5" fontWeight="470" textAnchor="start">{"28%"}</text>
    <text x="148" y="83" fill="#92929d" fontSize="7.5" fontWeight="470" textAnchor="start">{"03"}</text>
    <line x1="16" y1="98" x2="185" y2="98" stroke="#55545b" strokeWidth="0.6" opacity="0.48" />
    <text x="19" y="95" fill="#92929d" fontSize="7.5" fontWeight="470" textAnchor="start">{"品类 D"}</text>
    <text x="62" y="95" fill="#92929d" fontSize="7.5" fontWeight="470" textAnchor="start">{"53"}</text>
    <text x="105" y="95" fill="#efab54" fontSize="7.5" fontWeight="470" textAnchor="start">{"19%"}</text>
    <text x="148" y="95" fill="#92929d" fontSize="7.5" fontWeight="470" textAnchor="start">{"04"}</text>
    <line x1="16" y1="110" x2="185" y2="110" stroke="#55545b" strokeWidth="0.6" opacity="0.48" />
    <text x="19" y="107" fill="#92929d" fontSize="7.5" fontWeight="470" textAnchor="start">{"品类 E"}</text>
    <text x="62" y="107" fill="#92929d" fontSize="7.5" fontWeight="470" textAnchor="start">{"30"}</text>
    <text x="105" y="107" fill="#efab54" fontSize="7.5" fontWeight="470" textAnchor="start">{"12%"}</text>
    <text x="148" y="107" fill="#92929d" fontSize="7.5" fontWeight="470" textAnchor="start">{"05"}</text>
    <line x1="16" y1="122" x2="185" y2="122" stroke="#55545b" strokeWidth="0.6" opacity="0.48" />
    <text x="19" y="119" fill="#92929d" fontSize="7.5" fontWeight="470" textAnchor="start">{"品类 F"}</text>
    <text x="62" y="119" fill="#92929d" fontSize="7.5" fontWeight="470" textAnchor="start">{"19"}</text>
    <text x="105" y="119" fill="#efab54" fontSize="7.5" fontWeight="470" textAnchor="start">{"8%"}</text>
    <text x="148" y="119" fill="#92929d" fontSize="7.5" fontWeight="470" textAnchor="start">{"06"}</text>
  </>,
  // 11 100 到 120，谁在推
  <>
    <line x1="24" y1="44" x2="182" y2="44" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <line x1="24" y1="63" x2="182" y2="63" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <line x1="24" y1="82" x2="182" y2="82" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <line x1="24" y1="101" x2="182" y2="101" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <line x1="24" y1="120" x2="182" y2="120" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <rect x="18" y="75" width="18" height="47" rx="1" fill="#92929d" opacity="1" />
    <text x="27" y="71" fill="#e6ddd1" fontSize="7" fontWeight="600" textAnchor="middle">{"100"}</text>
    <rect x="43" y="62" width="18" height="13" rx="1" fill="#56bf95" opacity="1" />
    <text x="52" y="58" fill="#e6ddd1" fontSize="7" fontWeight="600" textAnchor="middle">{"+8"}</text>
    <rect x="68" y="51" width="18" height="11" rx="1" fill="#56bf95" opacity="1" />
    <text x="77" y="47" fill="#e6ddd1" fontSize="7" fontWeight="600" textAnchor="middle">{"+9"}</text>
    <rect x="93" y="51" width="18" height="6" rx="1" fill="#d37775" opacity="1" />
    <text x="102" y="47" fill="#e6ddd1" fontSize="7" fontWeight="600" textAnchor="middle">{"−3"}</text>
    <rect x="118" y="57" width="18" height="6" rx="1" fill="#d37775" opacity="1" />
    <text x="127" y="53" fill="#e6ddd1" fontSize="7" fontWeight="600" textAnchor="middle">{"−2"}</text>
    <rect x="143" y="63" width="18" height="7" rx="1" fill="#d37775" opacity="1" />
    <text x="152" y="59" fill="#e6ddd1" fontSize="7" fontWeight="600" textAnchor="middle">{"−4"}</text>
    <rect x="168" y="70" width="18" height="52" rx="1" fill="#efab54" opacity="1" />
    <text x="177" y="66" fill="#e6ddd1" fontSize="7" fontWeight="600" textAnchor="middle">{"120"}</text>
    <text x="26" y="136" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"01"}</text>
    <text x="51" y="136" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"02"}</text>
    <text x="76" y="136" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"03"}</text>
    <text x="101" y="136" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"04"}</text>
    <text x="126" y="136" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"05"}</text>
    <text x="151" y="136" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"06"}</text>
    <text x="176" y="136" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"07"}</text>
  </>,
  // 12 从哪来，又到哪去
  <>
    <rect x="30" y="40" width="136" height="16" rx="2" fill="#c58b49" opacity="1" />
    <path d="M42 54 C82 54 115 72 153 72 L153 85 C113 85 75 67 42 67 Z" fill="#ac8657" stroke="none" strokeWidth="0" strokeLinecap="round" strokeLinejoin="round" opacity="0.4" />
    <path d="M42 69 C82 69 115 111 153 111 L153 118 C113 118 75 76 42 76 Z" fill="#71583a" stroke="none" strokeWidth="0" strokeLinecap="round" strokeLinejoin="round" opacity="0.4" />
    <path d="M42 79 C82 79 115 86 153 86 L153 98 C113 98 75 91 42 91 Z" fill="#ac8657" stroke="none" strokeWidth="0" strokeLinecap="round" strokeLinejoin="round" opacity="0.4" />
    <path d="M42 95 C82 95 115 65 153 65 L153 72 C113 72 75 102 42 102 Z" fill="#71583a" stroke="none" strokeWidth="0" strokeLinecap="round" strokeLinejoin="round" opacity="0.4" />
    <path d="M42 104 C82 104 115 109 153 109 L153 125 C113 125 75 120 42 120 Z" fill="#ac8657" stroke="none" strokeWidth="0" strokeLinecap="round" strokeLinejoin="round" opacity="0.4" />
    <path d="M42 123 C82 123 115 132 153 132 L153 137 C113 137 75 128 42 128 Z" fill="#71583a" stroke="none" strokeWidth="0" strokeLinecap="round" strokeLinejoin="round" opacity="0.4" />
    <rect x="38" y="53" width="5" height="80" rx="1" fill="#efab54" opacity="0.87" />
    <rect x="153" y="51" width="5" height="88" rx="1" fill="#8d7f70" opacity="0.9" />
    <text x="98" y="50" fill="#151619" fontSize="8" fontWeight="730" textAnchor="middle">{"流向图"}</text>
  </>,
  // 13 这段增长干了什么
  <>
    <line x1="24" y1="44" x2="182" y2="44" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <line x1="24" y1="63" x2="182" y2="63" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <line x1="24" y1="82" x2="182" y2="82" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <line x1="24" y1="101" x2="182" y2="101" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <line x1="24" y1="120" x2="182" y2="120" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <path d="M19 121 L33 115 L50 100 L77 91 L96 95 L115 106 L142 91 L163 68 L188 60 L188 127 L19 127 Z" fill="#8c572c" stroke="none" strokeWidth="0" strokeLinecap="round" strokeLinejoin="round" opacity="0.22" />
    <path d="M19 121 L33 115 L50 100 L77 91 L96 95 L115 106 L142 91 L163 68 L188 60" fill="none" stroke="#efab54" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" opacity="1" />
    <circle cx="19" cy="121" r="2.5" fill="#efab54" opacity="1" />
    <circle cx="33" cy="115" r="2.5" fill="#efab54" opacity="1" />
    <circle cx="50" cy="100" r="2.5" fill="#efab54" opacity="1" />
    <circle cx="77" cy="91" r="2.5" fill="#efab54" opacity="1" />
    <circle cx="96" cy="95" r="2.5" fill="#efab54" opacity="1" />
    <circle cx="115" cy="106" r="2.5" fill="#efab54" opacity="1" />
    <circle cx="142" cy="91" r="2.5" fill="#efab54" opacity="1" />
    <circle cx="163" cy="68" r="2.5" fill="#efab54" opacity="1" />
    <circle cx="188" cy="60" r="4" fill="#efab54" opacity="1" />
    <rect x="164" y="52" width="24" height="12" rx="2" fill="#b87935" opacity="1" />
    <circle cx="16" cy="145" r="2.7" fill="#efab54" opacity="1" />
    <text x="22" y="147" fill="#92929d" fontSize="6.4" fontWeight="440" textAnchor="start">{"最近一期"}</text>
    <circle cx="67" cy="145" r="2.7" fill="#a7a9ae" opacity="1" />
    <text x="73" y="147" fill="#92929d" fontSize="6.4" fontWeight="440" textAnchor="start">{"对照数据"}</text>
    <circle cx="118" cy="145" r="2.7" fill="#a7a9ae" opacity="1" />
    <text x="124" y="147" fill="#92929d" fontSize="6.4" fontWeight="440" textAnchor="start">{"本期结果"}</text>
  </>,
  // 14 趋势转折的那一天
  <>
    <line x1="24" y1="44" x2="182" y2="44" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <line x1="24" y1="63" x2="182" y2="63" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <line x1="24" y1="82" x2="182" y2="82" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <line x1="24" y1="101" x2="182" y2="101" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <line x1="24" y1="120" x2="182" y2="120" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <line x1="19" y1="102" x2="19" y2="120" stroke="#d37775" strokeWidth="1" opacity="0.83" />
    <rect x="17" y="106" width="4.2" height="5" rx="0" fill="#d37775" opacity="0.82" />
    <line x1="26.1" y1="108.07966512028001" x2="26.1" y2="126.07966512028001" stroke="#56bf95" strokeWidth="1" opacity="0.83" />
    <rect x="24.1" y="112.07966512028001" width="4.2" height="6" rx="0" fill="#56bf95" opacity="0.82" />
    <line x1="33.2" y1="109.76993983924865" x2="33.2" y2="127.76993983924865" stroke="#56bf95" strokeWidth="1" opacity="0.83" />
    <rect x="31.2" y="113.76993983924865" width="4.2" height="7" rx="0" fill="#56bf95" opacity="0.82" />
    <line x1="40.3" y1="105.03687836265506" x2="40.3" y2="123.03687836265506" stroke="#d37775" strokeWidth="1" opacity="0.83" />
    <rect x="38.3" y="109.03687836265506" width="4.2" height="8" rx="0" fill="#d37775" opacity="0.82" />
    <line x1="47.4" y1="95.2934400967184" x2="47.4" y2="113.2934400967184" stroke="#56bf95" strokeWidth="1" opacity="0.83" />
    <rect x="45.4" y="99.2934400967184" width="4.2" height="9" rx="0" fill="#56bf95" opacity="0.82" />
    <line x1="54.5" y1="84.64126417509188" x2="54.5" y2="102.64126417509188" stroke="#56bf95" strokeWidth="1" opacity="0.83" />
    <rect x="52.5" y="88.64126417509188" width="4.2" height="5" rx="0" fill="#56bf95" opacity="0.82" />
    <line x1="61.599999999999994" y1="77.66963858801884" x2="61.599999999999994" y2="95.66963858801884" stroke="#d37775" strokeWidth="1" opacity="0.83" />
    <rect x="59.599999999999994" y="81.66963858801884" width="4.2" height="6" rx="0" fill="#d37775" opacity="0.82" />
    <line x1="68.69999999999999" y1="76.9927860788809" x2="68.69999999999999" y2="94.9927860788809" stroke="#56bf95" strokeWidth="1" opacity="0.83" />
    <rect x="66.69999999999999" y="80.9927860788809" width="4.2" height="7" rx="0" fill="#56bf95" opacity="0.82" />
    <line x1="75.8" y1="81.84701402161289" x2="75.8" y2="99.84701402161289" stroke="#56bf95" strokeWidth="1" opacity="0.83" />
    <rect x="73.8" y="85.84701402161289" width="4.2" height="8" rx="0" fill="#56bf95" opacity="0.82" />
    <line x1="82.9" y1="88.5005288853674" x2="82.9" y2="106.5005288853674" stroke="#d37775" strokeWidth="1" opacity="0.83" />
    <rect x="80.9" y="92.5005288853674" width="4.2" height="9" rx="0" fill="#d37775" opacity="0.82" />
    <line x1="90" y1="92.25599972129686" x2="90" y2="110.25599972129686" stroke="#56bf95" strokeWidth="1" opacity="0.83" />
    <rect x="88" y="96.25599972129686" width="4.2" height="5" rx="0" fill="#56bf95" opacity="0.82" />
    <line x1="97.1" y1="89.97125052287208" x2="97.1" y2="107.97125052287208" stroke="#56bf95" strokeWidth="1" opacity="0.83" />
    <rect x="95.1" y="93.97125052287208" width="4.2" height="6" rx="0" fill="#56bf95" opacity="0.82" />
    <line x1="104.19999999999999" y1="81.74542182290108" x2="104.19999999999999" y2="99.74542182290108" stroke="#d37775" strokeWidth="1" opacity="0.83" />
    <rect x="102.19999999999999" y="85.74542182290108" width="4.2" height="7" rx="0" fill="#d37775" opacity="0.82" />
    <line x1="111.3" y1="70.86576967653272" x2="111.3" y2="88.86576967653272" stroke="#56bf95" strokeWidth="1" opacity="0.83" />
    <rect x="109.3" y="74.86576967653272" width="4.2" height="8" rx="0" fill="#56bf95" opacity="0.82" />
    <line x1="118.39999999999999" y1="62.04365088033995" x2="118.39999999999999" y2="80.04365088033995" stroke="#56bf95" strokeWidth="1" opacity="0.83" />
    <rect x="116.39999999999999" y="66.04365088033995" width="4.2" height="9" rx="0" fill="#56bf95" opacity="0.82" />
    <line x1="125.5" y1="58.88630402986486" x2="125.5" y2="76.88630402986486" stroke="#d37775" strokeWidth="1" opacity="0.83" />
    <rect x="123.5" y="62.88630402986486" width="4.2" height="5" rx="0" fill="#d37775" opacity="0.82" />
    <line x1="132.6" y1="61.96112498399478" x2="132.6" y2="79.96112498399478" stroke="#56bf95" strokeWidth="1" opacity="0.83" />
    <rect x="130.6" y="65.96112498399478" width="4.2" height="6" rx="0" fill="#56bf95" opacity="0.82" />
    <line x1="139.7" y1="68.4911896155736" x2="139.7" y2="86.4911896155736" stroke="#56bf95" strokeWidth="1" opacity="0.83" />
    <rect x="137.7" y="72.4911896155736" width="4.2" height="7" rx="0" fill="#56bf95" opacity="0.82" />
    <line x1="146.8" y1="73.84541311861943" x2="146.8" y2="91.84541311861943" stroke="#d37775" strokeWidth="1" opacity="0.83" />
    <rect x="144.8" y="77.84541311861943" width="4.2" height="8" rx="0" fill="#d37775" opacity="0.82" />
    <line x1="153.9" y1="74.02369321359315" x2="153.9" y2="92.02369321359315" stroke="#56bf95" strokeWidth="1" opacity="0.83" />
    <rect x="151.9" y="78.02369321359315" width="4.2" height="9" rx="0" fill="#56bf95" opacity="0.82" />
    <line x1="161" y1="67.8034540818854" x2="161" y2="85.8034540818854" stroke="#56bf95" strokeWidth="1" opacity="0.83" />
    <rect x="159" y="71.8034540818854" width="4.2" height="5" rx="0" fill="#56bf95" opacity="0.82" />
    <line x1="168.1" y1="57.39570776737392" x2="168.1" y2="75.39570776737392" stroke="#d37775" strokeWidth="1" opacity="0.83" />
    <rect x="166.1" y="61.39570776737392" width="4.2" height="6" rx="0" fill="#d37775" opacity="0.82" />
    <line x1="175.2" y1="47.25857589157052" x2="175.2" y2="65.25857589157053" stroke="#56bf95" strokeWidth="1" opacity="0.83" />
    <rect x="173.2" y="51.25857589157052" width="4.2" height="7" rx="0" fill="#56bf95" opacity="0.82" />
    <line x1="70" y1="48" x2="70" y2="122" stroke="#efab54" strokeWidth="1.4" opacity="0.73" />
    <rect x="64" y="45" width="36" height="10" rx="2" fill="#b8874d" opacity="1" />
    <text x="182" y="43" fill="#d37775" fontSize="12" fontWeight="740" textAnchor="end">{"+25.0%"}</text>
    <text x="24" y="133" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"01"}</text>
    <text x="50" y="133" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"02"}</text>
    <text x="76" y="133" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"03"}</text>
    <text x="102" y="133" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"04"}</text>
    <text x="128" y="133" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"05"}</text>
    <text x="154" y="133" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"06"}</text>
    <text x="180" y="133" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"07"}</text>
  </>,
  // 15 年初到年底，谁上谁下
  <>
    <line x1="36" y1="45" x2="180" y2="45" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <line x1="36" y1="63.75" x2="180" y2="63.75" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <line x1="36" y1="82.5" x2="180" y2="82.5" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <line x1="36" y1="101.25" x2="180" y2="101.25" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <line x1="36" y1="120" x2="180" y2="120" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <text x="17" y="52" fill="#92929d" fontSize="7" fontWeight="440" textAnchor="start">{"01"}</text>
    <text x="17" y="68" fill="#92929d" fontSize="7" fontWeight="440" textAnchor="start">{"02"}</text>
    <text x="17" y="84" fill="#92929d" fontSize="7" fontWeight="440" textAnchor="start">{"03"}</text>
    <text x="17" y="100" fill="#92929d" fontSize="7" fontWeight="440" textAnchor="start">{"04"}</text>
    <text x="17" y="116" fill="#92929d" fontSize="7" fontWeight="440" textAnchor="start">{"05"}</text>
    <path d="M61 118 C98 118 96 61 135 59 L160 59" fill="none" stroke="#56bf95" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" opacity="1" />
    <path d="M61 53 C96 53 104 102 137 102 L160 102" fill="none" stroke="#98707d" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.62" />
    <path d="M61 72 C97 72 103 83 139 84 L160 85" fill="none" stroke="#ad8350" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" opacity="0.74" />
    <circle cx="61" cy="118" r="2.9" fill="#56bf95" opacity="1" />
    <circle cx="135" cy="59" r="2.9" fill="#56bf95" opacity="1" />
    <circle cx="160" cy="59" r="2.9" fill="#56bf95" opacity="1" />
    <text x="164" y="60" fill="#56bf95" fontSize="7" fontWeight="440" textAnchor="start">{"变化"}</text>
    <text x="57" y="136" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"01"}</text>
    <text x="85" y="136" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"02"}</text>
    <text x="113" y="136" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"03"}</text>
    <text x="141" y="136" fill="#777884" fontSize="6" fontWeight="420" textAnchor="middle">{"04"}</text>
  </>,
  // 16 总量和结构一起看
  <>
    <line x1="14" y1="42" x2="154" y2="42" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <line x1="14" y1="62.75" x2="154" y2="62.75" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <line x1="14" y1="83.5" x2="154" y2="83.5" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <line x1="14" y1="104.25" x2="154" y2="104.25" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <line x1="14" y1="125" x2="154" y2="125" stroke="#5b5d64" strokeWidth="0.65" opacity="0.33" />
    <path d="M14 52 Q60 42 95 46 T149 40 L149 126 L14 126 Z" fill="#735539" stroke="none" strokeWidth="0" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
    <path d="M14 84 Q47 88 64 78 T112 69 T149 63 L149 126 L14 126 Z" fill="#ae7c4c" stroke="none" strokeWidth="0" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
    <path d="M14 116 Q48 122 83 107 T149 109 L149 126 L14 126 Z" fill="#efab54" stroke="none" strokeWidth="0" strokeLinecap="round" strokeLinejoin="round" opacity="0.91" />
    <text x="153" y="46" fill="#92929d" fontSize="6.7" fontWeight="440" textAnchor="start">{"100%"}</text>
    <text x="153" y="61" fill="#92929d" fontSize="6.7" fontWeight="440" textAnchor="start">{"80%"}</text>
    <text x="153" y="76" fill="#92929d" fontSize="6.7" fontWeight="440" textAnchor="start">{"60%"}</text>
    <text x="153" y="91" fill="#92929d" fontSize="6.7" fontWeight="440" textAnchor="start">{"40%"}</text>
    <text x="153" y="106" fill="#92929d" fontSize="6.7" fontWeight="440" textAnchor="start">{"20%"}</text>
    <circle cx="16" cy="145" r="2.7" fill="#efab54" opacity="1" />
    <text x="22" y="147" fill="#92929d" fontSize="6.4" fontWeight="440" textAnchor="start">{"最近一期"}</text>
    <circle cx="67" cy="145" r="2.7" fill="#a7a9ae" opacity="1" />
    <text x="73" y="147" fill="#92929d" fontSize="6.4" fontWeight="440" textAnchor="start">{"对照数据"}</text>
    <circle cx="118" cy="145" r="2.7" fill="#a7a9ae" opacity="1" />
    <text x="124" y="147" fill="#92929d" fontSize="6.4" fontWeight="440" textAnchor="start">{"本期结果"}</text>
  </>,
  // 17 100 个人里几个买单
  <>
    <rect x="15" y="70" width="8.5" height="8.5" rx="2" fill="#3d3740" opacity="0.8" />
    <rect x="25" y="70" width="8.5" height="8.5" rx="2" fill="#3d3740" opacity="0.8" />
    <rect x="35" y="70" width="8.5" height="8.5" rx="2" fill="#3d3740" opacity="0.8" />
    <rect x="45" y="70" width="8.5" height="8.5" rx="2" fill="#3d3740" opacity="0.8" />
    <rect x="55" y="70" width="8.5" height="8.5" rx="2" fill="#3d3740" opacity="0.8" />
    <rect x="65" y="70" width="8.5" height="8.5" rx="2" fill="#3d3740" opacity="0.8" />
    <rect x="75" y="70" width="8.5" height="8.5" rx="2" fill="#3d3740" opacity="0.8" />
    <rect x="85" y="70" width="8.5" height="8.5" rx="2" fill="#3d3740" opacity="0.8" />
    <rect x="95" y="70" width="8.5" height="8.5" rx="2" fill="#3d3740" opacity="0.8" />
    <rect x="15" y="80" width="8.5" height="8.5" rx="2" fill="#3d3740" opacity="0.8" />
    <rect x="25" y="80" width="8.5" height="8.5" rx="2" fill="#3d3740" opacity="0.8" />
    <rect x="35" y="80" width="8.5" height="8.5" rx="2" fill="#3d3740" opacity="0.8" />
    <rect x="45" y="80" width="8.5" height="8.5" rx="2" fill="#3d3740" opacity="0.8" />
    <rect x="55" y="80" width="8.5" height="8.5" rx="2" fill="#3d3740" opacity="0.8" />
    <rect x="65" y="80" width="8.5" height="8.5" rx="2" fill="#3d3740" opacity="0.8" />
    <rect x="75" y="80" width="8.5" height="8.5" rx="2" fill="#3d3740" opacity="0.8" />
    <rect x="85" y="80" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <rect x="95" y="80" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <rect x="15" y="90" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <rect x="25" y="90" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <rect x="35" y="90" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <rect x="45" y="90" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <rect x="55" y="90" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <rect x="65" y="90" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <rect x="75" y="90" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <rect x="85" y="90" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <rect x="95" y="90" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <rect x="15" y="100" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <rect x="25" y="100" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <rect x="35" y="100" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <rect x="45" y="100" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <rect x="55" y="100" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <rect x="65" y="100" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <rect x="75" y="100" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <rect x="85" y="100" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <rect x="95" y="100" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <rect x="15" y="110" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <rect x="25" y="110" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <rect x="35" y="110" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <rect x="45" y="110" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <rect x="55" y="110" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <rect x="65" y="110" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <rect x="75" y="110" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <rect x="85" y="110" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <rect x="95" y="110" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <rect x="15" y="120" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <rect x="25" y="120" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <rect x="35" y="120" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <rect x="45" y="120" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <rect x="55" y="120" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <rect x="65" y="120" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <rect x="75" y="120" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <rect x="85" y="120" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <rect x="95" y="120" width="8.5" height="8.5" rx="2" fill="#efab54" opacity="0.94" />
    <text x="186" y="44" fill="#efab54" fontSize="21" fontWeight="770" textAnchor="end">{"38"}</text>
    <circle cx="120" cy="111" r="3" fill="#efab54" opacity="1" />
    <text x="129" y="114" fill="#92929d" fontSize="8" fontWeight="440" textAnchor="start">{"买单"}</text>
    <circle cx="120" cy="124" r="3" fill="#575360" opacity="1" />
    <text x="129" y="127" fill="#92929d" fontSize="8" fontWeight="440" textAnchor="start">{"其他"}</text>
  </>,
  // 18 体量差大，用面积
  <>
    <circle cx="103" cy="88" r="50" fill="#755035" opacity="0.33" />
    <circle cx="103" cy="88" r="43" fill="#f2bc74" opacity="1" />
    <circle cx="103" cy="88" r="46" fill="none" opacity="1" />
    <circle cx="43" cy="88" r="11" fill="#a47853" opacity="0.75" />
    <circle cx="161" cy="88" r="11" fill="#745c41" opacity="0.79" />
    <text x="103" y="89" fill="#fff3de" fontSize="21" fontWeight="790" textAnchor="middle">{"89%"}</text>
    <text x="103" y="106" fill="#fff3dd" fontSize="7" fontWeight="500" textAnchor="middle">{"主要部分"}</text>
    <text x="43" y="90" fill="#e6ddd1" fontSize="6" fontWeight="640" textAnchor="middle">{"6%"}</text>
    <text x="161" y="90" fill="#e6ddd1" fontSize="6" fontWeight="640" textAnchor="middle">{"5%"}</text>
  </>,
  // 19 一年的节奏，拉近看峰值
  <>
    <rect x="15" y="56" width="7.2" height="7.3" rx="0.8" fill="#2c2c31" opacity="0.87" />
    <rect x="23.8" y="56" width="7.2" height="7.3" rx="0.8" fill="#4d3d32" opacity="0.87" />
    <rect x="32.6" y="56" width="7.2" height="7.3" rx="0.8" fill="#835e38" opacity="0.87" />
    <rect x="41.400000000000006" y="56" width="7.2" height="7.3" rx="0.8" fill="#39312c" opacity="0.87" />
    <rect x="50.2" y="56" width="7.2" height="7.3" rx="0.8" fill="#664b36" opacity="0.87" />
    <rect x="59" y="56" width="7.2" height="7.3" rx="0.8" fill="#2c2c31" opacity="0.87" />
    <rect x="67.80000000000001" y="56" width="7.2" height="7.3" rx="0.8" fill="#4d3d32" opacity="0.87" />
    <rect x="76.60000000000001" y="56" width="7.2" height="7.3" rx="0.8" fill="#835e38" opacity="0.87" />
    <rect x="85.4" y="56" width="7.2" height="7.3" rx="0.8" fill="#39312c" opacity="0.87" />
    <rect x="94.2" y="56" width="7.2" height="7.3" rx="0.8" fill="#664b36" opacity="0.87" />
    <rect x="103" y="56" width="7.2" height="7.3" rx="0.8" fill="#2c2c31" opacity="0.87" />
    <rect x="111.80000000000001" y="56" width="7.2" height="7.3" rx="0.8" fill="#4d3d32" opacity="0.87" />
    <rect x="120.60000000000001" y="56" width="7.2" height="7.3" rx="0.8" fill="#835e38" opacity="0.87" />
    <rect x="129.4" y="56" width="7.2" height="7.3" rx="0.8" fill="#39312c" opacity="0.87" />
    <rect x="15" y="65" width="7.2" height="7.3" rx="0.8" fill="#39312c" opacity="0.87" />
    <rect x="23.8" y="65" width="7.2" height="7.3" rx="0.8" fill="#664b36" opacity="0.87" />
    <rect x="32.6" y="65" width="7.2" height="7.3" rx="0.8" fill="#2c2c31" opacity="0.87" />
    <rect x="41.400000000000006" y="65" width="7.2" height="7.3" rx="0.8" fill="#4d3d32" opacity="0.87" />
    <rect x="50.2" y="65" width="7.2" height="7.3" rx="0.8" fill="#835e38" opacity="0.87" />
    <rect x="59" y="65" width="7.2" height="7.3" rx="0.8" fill="#39312c" opacity="0.87" />
    <rect x="67.80000000000001" y="65" width="7.2" height="7.3" rx="0.8" fill="#664b36" opacity="0.87" />
    <rect x="76.60000000000001" y="65" width="7.2" height="7.3" rx="0.8" fill="#2c2c31" opacity="0.87" />
    <rect x="85.4" y="65" width="7.2" height="7.3" rx="0.8" fill="#4d3d32" opacity="0.87" />
    <rect x="94.2" y="65" width="7.2" height="7.3" rx="0.8" fill="#835e38" opacity="0.87" />
    <rect x="103" y="65" width="7.2" height="7.3" rx="0.8" fill="#39312c" opacity="0.87" />
    <rect x="111.80000000000001" y="65" width="7.2" height="7.3" rx="0.8" fill="#664b36" opacity="0.87" />
    <rect x="120.60000000000001" y="65" width="7.2" height="7.3" rx="0.8" fill="#2c2c31" opacity="0.87" />
    <rect x="129.4" y="65" width="7.2" height="7.3" rx="0.8" fill="#4d3d32" opacity="0.87" />
    <rect x="15" y="74" width="7.2" height="7.3" rx="0.8" fill="#4d3d32" opacity="0.87" />
    <rect x="23.8" y="74" width="7.2" height="7.3" rx="0.8" fill="#835e38" opacity="0.87" />
    <rect x="32.6" y="74" width="7.2" height="7.3" rx="0.8" fill="#39312c" opacity="0.87" />
    <rect x="41.400000000000006" y="74" width="7.2" height="7.3" rx="0.8" fill="#664b36" opacity="0.87" />
    <rect x="50.2" y="74" width="7.2" height="7.3" rx="0.8" fill="#2c2c31" opacity="0.87" />
    <rect x="59" y="74" width="7.2" height="7.3" rx="0.8" fill="#4d3d32" opacity="0.87" />
    <rect x="67.80000000000001" y="74" width="7.2" height="7.3" rx="0.8" fill="#835e38" opacity="0.87" />
    <rect x="76.60000000000001" y="74" width="7.2" height="7.3" rx="0.8" fill="#39312c" opacity="0.87" />
    <rect x="85.4" y="74" width="7.2" height="7.3" rx="0.8" fill="#664b36" opacity="0.87" />
    <rect x="94.2" y="74" width="7.2" height="7.3" rx="0.8" fill="#2c2c31" opacity="0.87" />
    <rect x="103" y="74" width="7.2" height="7.3" rx="0.8" fill="#4d3d32" opacity="0.87" />
    <rect x="111.80000000000001" y="74" width="7.2" height="7.3" rx="0.8" fill="#835e38" opacity="0.87" />
    <rect x="120.60000000000001" y="74" width="7.2" height="7.3" rx="0.8" fill="#39312c" opacity="0.87" />
    <rect x="129.4" y="74" width="7.2" height="7.3" rx="0.8" fill="#664b36" opacity="0.87" />
    <rect x="15" y="83" width="7.2" height="7.3" rx="0.8" fill="#664b36" opacity="0.87" />
    <rect x="23.8" y="83" width="7.2" height="7.3" rx="0.8" fill="#2c2c31" opacity="0.87" />
    <rect x="32.6" y="83" width="7.2" height="7.3" rx="0.8" fill="#4d3d32" opacity="0.87" />
    <rect x="41.400000000000006" y="83" width="7.2" height="7.3" rx="0.8" fill="#835e38" opacity="0.87" />
    <rect x="50.2" y="83" width="7.2" height="7.3" rx="0.8" fill="#39312c" opacity="0.87" />
    <rect x="59" y="83" width="7.2" height="7.3" rx="0.8" fill="#664b36" opacity="0.87" />
    <rect x="67.80000000000001" y="83" width="7.2" height="7.3" rx="0.8" fill="#2c2c31" opacity="0.87" />
    <rect x="76.60000000000001" y="83" width="7.2" height="7.3" rx="0.8" fill="#4d3d32" opacity="0.87" />
    <rect x="85.4" y="83" width="7.2" height="7.3" rx="0.8" fill="#835e38" opacity="0.87" />
    <rect x="94.2" y="83" width="7.2" height="7.3" rx="0.8" fill="#39312c" opacity="0.87" />
    <rect x="103" y="83" width="7.2" height="7.3" rx="0.8" fill="#664b36" opacity="0.87" />
    <rect x="111.80000000000001" y="83" width="7.2" height="7.3" rx="0.8" fill="#2c2c31" opacity="0.87" />
    <rect x="120.60000000000001" y="83" width="7.2" height="7.3" rx="0.8" fill="#4d3d32" opacity="0.87" />
    <rect x="129.4" y="83" width="7.2" height="7.3" rx="0.8" fill="#835e38" opacity="0.87" />
    <rect x="15" y="92" width="7.2" height="7.3" rx="0.8" fill="#835e38" opacity="0.87" />
    <rect x="23.8" y="92" width="7.2" height="7.3" rx="0.8" fill="#39312c" opacity="0.87" />
    <rect x="32.6" y="92" width="7.2" height="7.3" rx="0.8" fill="#664b36" opacity="0.87" />
    <rect x="41.400000000000006" y="92" width="7.2" height="7.3" rx="0.8" fill="#2c2c31" opacity="0.87" />
    <rect x="50.2" y="92" width="7.2" height="7.3" rx="0.8" fill="#4d3d32" opacity="0.87" />
    <rect x="59" y="92" width="7.2" height="7.3" rx="0.8" fill="#835e38" opacity="0.87" />
    <rect x="67.80000000000001" y="92" width="7.2" height="7.3" rx="0.8" fill="#39312c" opacity="0.87" />
    <rect x="76.60000000000001" y="92" width="7.2" height="7.3" rx="0.8" fill="#664b36" opacity="0.87" />
    <rect x="85.4" y="92" width="7.2" height="7.3" rx="0.8" fill="#2c2c31" opacity="0.87" />
    <rect x="94.2" y="92" width="7.2" height="7.3" rx="0.8" fill="#4d3d32" opacity="0.87" />
    <rect x="103" y="92" width="7.2" height="7.3" rx="0.8" fill="#835e38" opacity="0.87" />
    <rect x="111.80000000000001" y="92" width="7.2" height="7.3" rx="0.8" fill="#39312c" opacity="0.87" />
    <rect x="120.60000000000001" y="92" width="7.2" height="7.3" rx="0.8" fill="#664b36" opacity="0.87" />
    <rect x="129.4" y="92" width="7.2" height="7.3" rx="0.8" fill="#2c2c31" opacity="0.87" />
    <rect x="15" y="101" width="7.2" height="7.3" rx="0.8" fill="#2c2c31" opacity="0.87" />
    <rect x="23.8" y="101" width="7.2" height="7.3" rx="0.8" fill="#4d3d32" opacity="0.87" />
    <rect x="32.6" y="101" width="7.2" height="7.3" rx="0.8" fill="#835e38" opacity="0.87" />
    <rect x="41.400000000000006" y="101" width="7.2" height="7.3" rx="0.8" fill="#39312c" opacity="0.87" />
    <rect x="50.2" y="101" width="7.2" height="7.3" rx="0.8" fill="#664b36" opacity="0.87" />
    <rect x="59" y="101" width="7.2" height="7.3" rx="0.8" fill="#2c2c31" opacity="0.87" />
    <rect x="67.80000000000001" y="101" width="7.2" height="7.3" rx="0.8" fill="#4d3d32" opacity="0.87" />
    <rect x="76.60000000000001" y="101" width="7.2" height="7.3" rx="0.8" fill="#835e38" opacity="0.87" />
    <rect x="85.4" y="101" width="7.2" height="7.3" rx="0.8" fill="#39312c" opacity="0.87" />
    <rect x="94.2" y="101" width="7.2" height="7.3" rx="0.8" fill="#664b36" opacity="0.87" />
    <rect x="103" y="101" width="7.2" height="7.3" rx="0.8" fill="#2c2c31" opacity="0.87" />
    <rect x="111.80000000000001" y="101" width="7.2" height="7.3" rx="0.8" fill="#4d3d32" opacity="0.87" />
    <rect x="120.60000000000001" y="101" width="7.2" height="7.3" rx="0.8" fill="#835e38" opacity="0.87" />
    <rect x="129.4" y="101" width="7.2" height="7.3" rx="0.8" fill="#39312c" opacity="0.87" />
    <text x="187" y="50" fill="#e6ddd1" fontSize="20" fontWeight="750" textAnchor="end">{"3.2 万"}</text>
    <rect x="132" y="60" width="56" height="25" rx="2" fill="#f6f1e8" opacity="1" />
    <text x="160" y="75" fill="#222227" fontSize="11" fontWeight="730" textAnchor="middle">{"+1,860"}</text>
    <rect x="165" y="86" width="17" height="17" rx="3" fill="#efab54" opacity="0.92" />
    <rect x="169" y="90" width="9" height="9" rx="2" fill="#9e5839" opacity="1" />
    <circle cx="16" cy="145" r="2.7" fill="#efab54" opacity="1" />
    <text x="22" y="147" fill="#92929d" fontSize="6.4" fontWeight="440" textAnchor="start">{"最近一期"}</text>
    <circle cx="67" cy="145" r="2.7" fill="#a7a9ae" opacity="1" />
    <text x="73" y="147" fill="#92929d" fontSize="6.4" fontWeight="440" textAnchor="start">{"对照数据"}</text>
    <circle cx="118" cy="145" r="2.7" fill="#a7a9ae" opacity="1" />
    <text x="124" y="147" fill="#92929d" fontSize="6.4" fontWeight="440" textAnchor="start">{"本期结果"}</text>
  </>,
  // 20 一周量级大看板
  <>
    <path d="M102.66 79.02 L104.279 52.068 A38 38 0 0 1 130.362 64.71 L110.21 82.679 A11 11 0 0 0 102.66 79.02 Z" fill="#8c6844" stroke="#2b2421" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />
    <path d="M110.996 83.67 L130.623 69.858 A35 35 0 0 1 136.499 95.901 L112.843 91.854 A11 11 0 0 0 110.996 83.67 Z" fill="#9e764a" stroke="#2b2421" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />
    <path d="M112.558 93.086 L137.514 100.382 A37 37 0 0 1 119.862 122.403 L107.31 99.633 A11 11 0 0 0 112.558 93.086 Z" fill="#70583d" stroke="#2b2421" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />
    <path d="M106.17 100.179 L115.268 122.388 A35 35 0 0 1 88.571 122.321 L97.779 100.158 A11 11 0 0 0 106.17 100.179 Z" fill="#8c6844" stroke="#2b2421" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />
    <path d="M96.642 99.607 L81.053 127.553 A43 43 0 0 1 60.667 101.858 L91.427 93.034 A11 11 0 0 0 96.642 99.607 Z" fill="#9e764a" stroke="#2b2421" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />
    <path d="M91.148 91.8 L53.661 98.019 A49 49 0 0 1 62.069 61.601 L93.036 83.625 A11 11 0 0 0 91.148 91.8 Z" fill="#e5a957" stroke="#2b2421" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" opacity="1" />
    <path d="M93.827 82.638 L76.737 67.246 A34 34 0 0 1 100.131 56.051 L101.395 79.017 A11 11 0 0 0 93.827 82.638 Z" fill="#8c6844" stroke="#2b2421" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />
    <text x="102" y="92" fill="#e6ddd1" fontSize="9" fontWeight="700" textAnchor="middle">{"25%"}</text>
    <text x="102" y="145" fill="#efab54" fontSize="6.7" fontWeight="590" textAnchor="middle">{"按周期比较"}</text>
  </>,
];
