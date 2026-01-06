import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'data/providers/youtube_player_provider.dart';
import 'data/providers/lookup_provider.dart';
import 'data/providers/events_provider.dart';
import 'features/youtube_player/subtitle_widget.dart';
import 'features/youtube_player/subtitle_list_view.dart';
import 'data/models/subtitle.dart';
import 'package:youtube_player_iframe/youtube_player_iframe.dart';

void main() {
  runApp(
    MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => YoutubePlayerProvider()),
        ChangeNotifierProvider(create: (_) => LookupProvider()),
        ChangeNotifierProvider(create: (_) => EventsProvider()),
      ],
      child: const MyApp(),
    ),
  );
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Spelless Learning',
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: Colors.blue),
        useMaterial3: true,
      ),
      home: const MainScreen(),
    );
  }
}

class MainScreen extends StatefulWidget {
  const MainScreen({super.key});

  @override
  State<MainScreen> createState() => _MainScreenState();
}

class _MainScreenState extends State<MainScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) async {
      final videoId = '5AJMObGiaVo'; // Video requested by user
      context.read<YoutubePlayerProvider>().initialize(videoId);

      final subs = await context.read<LookupProvider>().fetchTranscript(
        videoId,
      );
      if (mounted) {
        context.read<YoutubePlayerProvider>().setSubtitles(subs);
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Spelless English'),
        actions: [
          Consumer<LookupProvider>(
            builder: (context, lookup, _) {
              return TextButton.icon(
                onPressed: lookup.toggleLanguage,
                icon: Icon(
                  lookup.isVietnamese ? Icons.language : Icons.translate,
                  color: Colors.white,
                ),
                label: Text(
                  lookup.isVietnamese ? 'VI' : 'EN',
                  style: const TextStyle(color: Colors.white),
                ),
              );
            },
          ),
        ],
      ),
      body: Selector<YoutubePlayerProvider, bool>(
        selector: (_, provider) => provider.isInitialized,
        builder: (context, isInitialized, _) {
          if (!isInitialized) {
            return const Center(child: CircularProgressIndicator());
          }

          return Column(
            children: [
              AspectRatio(
                aspectRatio: 16 / 9,
                child: YoutubePlayer(
                  controller: context.read<YoutubePlayerProvider>().controller,
                ),
              ),
              Consumer2<YoutubePlayerProvider, LookupProvider>(
                builder: (context, ytProvider, lookup, _) {
                  final curSub = ytProvider.currentSubtitle;
                  if (curSub == null || !lookup.isVietnamese) {
                    return const SizedBox.shrink();
                  }
                  // We'll need to match the current subtitle to get its translation
                  // For now, looking for match in transcript results if available
                  return Container(
                    padding: const EdgeInsets.all(12),
                    color: Colors.blue.withOpacity(0.1),
                    width: double.infinity,
                    child: Text(
                      curSub.textVi ?? 'Translating...',
                      textAlign: TextAlign.center,
                      style: const TextStyle(
                        fontSize: 16,
                        fontStyle: FontStyle.italic,
                        fontWeight: FontWeight.bold,
                        color: Colors.blueAccent,
                      ),
                    ),
                  );
                },
              ),
              const SubtitleWidget(),
              Expanded(
                child: Selector<YoutubePlayerProvider, List<Subtitle>>(
                  selector: (_, provider) => provider.subtitles,
                  builder: (context, subtitles, _) {
                    return SubtitleListView(subtitles: subtitles);
                  },
                ),
              ),
            ],
          );
        },
      ),
    );
  }
}
