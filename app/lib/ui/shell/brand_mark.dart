import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';

import '../../state/app_info.dart';
import '../theme/theme.dart';

/// 万心的品牌图形:一条黑金鱼。
///
/// 图形由 `assets/brand/` 下的品牌美术提供
/// (`goldfish.png` 主视觉、`goldfish_icon.png` 启动器方形图标),不再使用
/// 旧鲸尾矢量或 `BrandGlyph`。
///
/// - 默认铺满主视觉 `goldfish.png`;深浅模式共用一张,黑底上靠金色描边读形。
/// - [color]:单一平涂(安静页脚、单色水印)。用 `srcIn` 把不透明部分染成该色。
/// - [tile]:启动器方形图标 `goldfish_icon.png`。
class BrandMark extends StatelessWidget {
  const BrandMark({super.key, this.size = 28, this.color, this.tile = false});

  /// Height of the mark (its width is [aspect] × this), or the side of the tile when
  /// [tile] is true.
  final double size;

  /// A flat tint instead of the full-colour mark. Ignored on a tile.
  final Color? color;

  /// The square launcher icon (splash, about, update).
  final bool tile;

  /// 主视觉与方形图标的宽高比。
  static const aspect = 1.0;

  /// 视觉中心。金鱼图按正方形居中南、北留白;中心即框中心。
  static final visualCentre = const Offset(0.5, 0.5);

  /// 方形图标里需要视觉补偿时为正值;当前美术居中,不偏移。
  static Offset opticalShift(double size) => Offset.zero;

  @override
  Widget build(BuildContext context) {
    final child = Image.asset(
      tile ? 'assets/brand/wanxin_icon.png' : color != null ? 'assets/brand/wanxin_mark.png' : 'assets/brand/wanxin_icon.png',
      width: tile ? size : size * aspect,
      height: size,
      fit: BoxFit.contain,
      filterQuality: FilterQuality.high,
      isAntiAlias: true,
      gaplessPlayback: true,
      excludeFromSemantics: true,
    );
    final painted = color != null && !tile
        ? ColorFiltered(colorFilter: ColorFilter.mode(color!, BlendMode.srcIn), child: child)
        : child;
    return Semantics(label: AppInfo.wordmark, image: true, child: painted);
  }
}

/// The mark and a wordmark on one line.
///
/// Everything follows the word's size (0.95 × [height] by default, times the app's
/// text scale):
/// - the mark is [glyphScale] × the word's size tall;
/// - its visual centre ([BrandMark.visualCentre]) sits on the centre of the word's
///   main band: the x-height for a lowercase word (「wx」), the cap height for
///   capitals (「WX」);
/// - [gapScale] × the word's size separates the mark's ink from the word.
class BrandLockup extends StatelessWidget {
  const BrandLockup({
    super.key,
    this.height = 20,
    this.fontSize,
    this.label = AppInfo.wordmark,
    this.color,
    this.glyphColor,
    this.word,
  });

  /// The lockup's size; the word is set at 0.95 × this unless [fontSize] is given.
  final double height;

  /// The word's size, overriding the one derived from [height].
  final double? fontSize;

  final String label;

  /// The word's colour (default: onSurface).
  final Color? color;

  /// A flat mark tint instead of the full-colour mark.
  final Color? glyphColor;

  /// Drawn in place of [label] at the word's size (the drawer's online count);
  /// the mark still centres on [label]'s band.
  final Widget? word;

  /// Mark height / word size.
  static const glyphScale = 1.25;

  /// Gap between the mark and the word / word size.
  static const gapScale = 0.36;

  /// x-height and cap height of the system sans, in ems (Roboto: 1082 and 1456 of
  /// 2048 units).
  static const xHeight = 0.528;
  static const capHeight = 0.711;

  /// Height above the baseline of the line the mark centres on, for [label] set at
  /// [size].
  static double centreRise(String label, double size) =>
      (label.contains(RegExp('[a-z]')) ? xHeight : capHeight) * size / 2;

  /// Where the word starts, from the lockup's left edge, for a word drawn at [size]
  /// (after text scaling): mark width + gap.
  static double wordInset(double size) => size * glyphScale * BrandMark.aspect + size * gapScale;

  double get _size => fontSize ?? height * 0.95;

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    // The word's drawn size: the mark and the gap scale with the text.
    final drawn = MediaQuery.textScalerOf(context).scale(_size);
    final glyph = drawn * glyphScale;
    return Row(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.baseline,
      textBaseline: TextBaseline.alphabetic,
      children: [
        _GlyphBaseline(
          // A baseline this far below the mark's top puts its visual centre on the
          // word's x-height (or cap-height) centre when the row aligns baselines.
          baseline: glyph * BrandMark.visualCentre.dy + centreRise(label, drawn),
          child: BrandMark(size: glyph, color: glyphColor),
        ),
        SizedBox(width: drawn * gapScale),
        word ??
            Text(
              label,
              style: AppType.wordmark(size: _size, color: color ?? scheme.onSurface),
            ),
      ],
    );
  }
}

/// Reports [baseline] as its child's alphabetic baseline.
class _GlyphBaseline extends SingleChildRenderObjectWidget {
  const _GlyphBaseline({required this.baseline, required super.child});

  final double baseline;

  @override
  RenderObject createRenderObject(BuildContext context) => _RenderGlyphBaseline(baseline);

  @override
  void updateRenderObject(BuildContext context, _RenderGlyphBaseline renderObject) {
    renderObject.baseline = baseline;
  }
}

class _RenderGlyphBaseline extends RenderProxyBox {
  _RenderGlyphBaseline(this._baseline);

  double _baseline;

  set baseline(double value) {
    if (value == _baseline) return;
    _baseline = value;
    markNeedsLayout();
  }

  @override
  double? computeDistanceToActualBaseline(TextBaseline baseline) => _baseline;

  @override
  double? computeDryBaseline(BoxConstraints constraints, TextBaseline baseline) => _baseline;
}
