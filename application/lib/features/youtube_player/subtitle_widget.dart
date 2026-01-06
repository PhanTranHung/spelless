import 'package:application/data/providers/events_provider.dart';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../data/models/subtitle.dart';
import '../../data/providers/youtube_player_provider.dart';
import '../../data/providers/lookup_provider.dart';

class SubtitleWidget extends StatelessWidget {
  const SubtitleWidget({super.key});

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<YoutubePlayerProvider>();
    final currentSub = provider.currentSubtitle;

    if (currentSub == null) {
      return const SizedBox(height: 50);
    }

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      alignment: Alignment.center,
      child: Wrap(
        spacing: 4,
        runSpacing: 4,
        alignment: WrapAlignment.center,
        children: currentSub.tokens.map((token) {
          return InkWell(
            onTap: () => _onTokenTap(context, token, currentSub.text),
            child: Text(
              token.text,
              style: const TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.w500,
                color: Colors.white,
                backgroundColor: Colors.black54,
              ),
            ),
          );
        }).toList(),
      ),
    );
  }

  void _onTokenTap(BuildContext context, Token token, String sentence) {
    final lookupProvider = context.read<LookupProvider>();
    final eventsProvider = context.read<EventsProvider>();

    lookupProvider.lookup(token.text, sentence);
    eventsProvider.tapWord(token.text, sentence);

    // Show mini-card (BottomSheet for now)
    showModalBottomSheet(
      context: context,
      backgroundColor: Colors.transparent,
      builder: (context) => _WordMiniCard(word: token.text),
    );
  }
}

class _WordMiniCard extends StatelessWidget {
  final String word;
  const _WordMiniCard({required this.word});

  @override
  Widget build(BuildContext context) {
    final lookup = context.watch<LookupProvider>();
    final events = context.read<EventsProvider>();

    return Container(
      decoration: const BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      padding: const EdgeInsets.all(24),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            word,
            style: Theme.of(
              context,
            ).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 8),
          if (lookup.isLoading)
            const Center(child: CircularProgressIndicator())
          else if (lookup.lastResult != null) ...[
            Text(
              lookup.isVietnamese && lookup.lastResult!['meaningVi'] != null
                  ? lookup.lastResult!['meaningVi']
                  : (lookup.lastResult!['meaning'] ??
                        lookup
                            .lastResult!['oxford']?['staticDefinition']?['meaning'] ??
                        'No definition found.'),
              style: const TextStyle(fontSize: 16),
            ),
            const SizedBox(height: 16),
            Row(
              children: [
                ElevatedButton(
                  onPressed: () {
                    events.saveWord(word);
                    Navigator.pop(context);
                  },
                  child: const Text('Save'),
                ),
                const SizedBox(width: 8),
                OutlinedButton(
                  onPressed: () {
                    events.markKnown(word);
                    Navigator.pop(context);
                  },
                  child: const Text('Known'),
                ),
              ],
            ),
          ] else
            const Text('Tra cứu thất bại.'),
        ],
      ),
    );
  }
}
