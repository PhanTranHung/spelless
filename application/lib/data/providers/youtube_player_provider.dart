import 'package:flutter/material.dart';
import 'package:youtube_player_iframe/youtube_player_iframe.dart';
import '../models/subtitle.dart';

class YoutubePlayerProvider extends ChangeNotifier {
  late YoutubePlayerController _controller;
  List<Subtitle> _subtitles = [];
  Subtitle? _currentSubtitle;
  Duration _currentTime = Duration.zero;

  YoutubePlayerController get controller => _controller;
  Subtitle? get currentSubtitle => _currentSubtitle;
  Duration get currentTime => _currentTime;
  List<Subtitle> get subtitles => _subtitles;

  void initialize(String videoId) {
    _controller = YoutubePlayerController.fromVideoId(
      videoId: videoId,
      params: const YoutubePlayerParams(
        showControls: true,
        showFullscreenButton: true,
      ),
    );

    // Listen to video progress
    _controller.videoStateStream.listen((state) {
      _currentTime = Duration(milliseconds: (state.position.inMilliseconds));
      _updateCurrentSubtitle();
    });
  }

  void setSubtitles(List<Subtitle> subs) {
    _subtitles = subs;
    notifyListeners();
  }

  void _updateCurrentSubtitle() {
    final active = _subtitles.firstWhere(
      (s) => _currentTime >= s.start && _currentTime <= s.end,
      orElse: () => Subtitle(
        start: Duration.zero,
        end: Duration.zero,
        text: '',
        tokens: [],
      ),
    );

    if (active != _currentSubtitle) {
      _currentSubtitle = active.text.isEmpty ? null : active;
      notifyListeners();
    }
  }

  @override
  void dispose() {
    _controller.close();
    super.dispose();
  }
}
