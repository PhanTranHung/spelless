import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../data/models/subtitle.dart';
import '../../data/providers/youtube_player_provider.dart';

class SubtitleListView extends StatefulWidget {
  final List<Subtitle> subtitles;
  const SubtitleListView({super.key, required this.subtitles});

  @override
  State<SubtitleListView> createState() => _SubtitleListViewState();
}

class _SubtitleListViewState extends State<SubtitleListView> {
  final ScrollController _scrollController = ScrollController();

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<YoutubePlayerProvider>();
    final currentSub = provider.currentSubtitle;

    // Auto-scroll logic (Simplified)
    if (currentSub != null) {
      final index = widget.subtitles.indexOf(currentSub);
      if (index != -1) {
        _scrollController.animateTo(
          index * 60.0, // Assuming average height
          duration: const Duration(milliseconds: 300),
          curve: Curves.easeInOut,
        );
      }
    }

    return ListView.builder(
      controller: _scrollController,
      itemCount: widget.subtitles.length,
      itemBuilder: (context, index) {
        final sub = widget.subtitles[index];
        final isActive = sub == currentSub;

        return ListTile(
          tileColor: isActive ? Colors.blue.withOpacity(0.1) : null,
          title: Text(
            sub.text,
            style: TextStyle(
              color: isActive ? Colors.blue : Colors.black87,
              fontWeight: isActive ? FontWeight.bold : FontWeight.normal,
            ),
          ),
          onTap: () {
            provider.controller.seekTo(
              seconds: sub.start.inSeconds.toDouble(),
              allowSeekAhead: true,
            );
          },
        );
      },
    );
  }
}
