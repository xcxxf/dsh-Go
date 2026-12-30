// 万心：原来的鲸尾活动指示器改成黑金鱼小图标。
// Kept the old class/utility names so the chat activity strip and the empty
// state compile unchanged; the artwork is now our own goldfish.

import 'package:flutter/widgets.dart';

/// 万心金（浅色页面）与提亮金（深色页面）。
const deepSeekBlue = Color(0xFFD9A441);
const deepSeekBlueDark = Color(0xFFF0C766);

/// 按亮度取金鱼的金色。
Color whaleColorFor(Brightness brightness) => brightness == Brightness.dark ? deepSeekBlueDark : deepSeekBlue;

/// 一个小黑金鱼活动指示器。保留旧的构造参数（level / color / height / still）。
class WhaleTail extends StatelessWidget {
  const WhaleTail({super.key, this.level = 1, required this.color, this.height = 20, this.still = false});

  final int level;
  final Color color;
  final double height;
  final bool still;

  @override
  Widget build(BuildContext context) {
    return Image.asset(
      'assets/brand/goldfish.png',
      height: height,
      width: height,
      fit: BoxFit.contain,
      color: color,
      colorBlendMode: BlendMode.srcIn,
      semanticLabel: '万心',
    );
  }
}
