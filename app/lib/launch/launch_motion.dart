// 启动画面的时长和尺寸。默认动画（黑金鱼启动画面）的时间线在 ui/launch/launch_overlay.dart。
//
//   交接后     默认：黑金鱼启动画面 2.6 s；自定义：画面淡入（360 ms），播一轮
//   播完       界面可用就整层 300 ms 淡出（AppMotion.std）；轻点屏幕随时跳过
//
// 系统要求减少动画时只有静止的图标，界面可用就直接切走，不震也不响。

abstract final class LaunchMotion {
  /// The whole layer fading away once the app is usable.
  static const leave = Duration(milliseconds: 300);

  /// A custom launch screen fading in over the system's picture.
  static const customIn = Duration(milliseconds: 360);

  /// The default black-goldfish splash settling into the app.
  static const defaultMotion = Duration(milliseconds: 2600);

  /// The system's launch icon square on AOSP (launch/LaunchGeometry.kt): where a preview
  /// without a measured splash puts it.
  static const iconSize = 160.0;
}
