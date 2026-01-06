import 'package:flutter/material.dart';
import 'package:youtube_player_iframe/youtube_player_iframe.dart';
import '../models/subtitle.dart';

class YoutubePlayerProvider extends ChangeNotifier {
  late YoutubePlayerController _controller;
  bool _isInitialized = false;
  List<Subtitle> _subtitles = [];
  Subtitle? _currentSubtitle;
  Duration _currentTime = Duration.zero;

  String? _currentVideoId;

  YoutubePlayerController get controller => _controller;
  bool get isInitialized => _isInitialized;
  Subtitle? get currentSubtitle => _currentSubtitle;
  Duration get currentTime => _currentTime;
  List<Subtitle> get subtitles => _subtitles;

  void initialize(String videoId) {
    if (_isInitialized && _currentVideoId == videoId) return;

    if (_isInitialized) {
      _controller.close();
    }

    _currentVideoId = videoId;
    _controller = YoutubePlayerController(
      params: const YoutubePlayerParams(
        showControls: true,
        showFullscreenButton: false,
        strictRelatedVideos: false,
        enableCaption: false,
      ),
    );

    _controller.loadVideoById(videoId: videoId);

    _isInitialized = true;
    notifyListeners();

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
    try {
      final active = _subtitles.firstWhere(
        (s) => _currentTime >= s.start && _currentTime <= s.end,
      );
      if (active != _currentSubtitle) {
        _currentSubtitle = active;
        notifyListeners();
      }
    } catch (_) {
      if (_currentSubtitle != null) {
        _currentSubtitle = null;
        notifyListeners();
      }
    }
  }

  @override
  void dispose() {
    _controller.close();
    super.dispose();
  }
}
