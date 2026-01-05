import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'data/providers/youtube_player_provider.dart';
import 'data/providers/lookup_provider.dart';
import 'data/providers/events_provider.dart';
import 'features/youtube_player/subtitle_widget.dart';
import 'features/youtube_player/subtitle_list_view.dart';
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
      final videoId = 'f_6mG17xP_k'; // Demo video ID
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
    final provider = context.watch<YoutubePlayerProvider>();

    return Scaffold(
      appBar: AppBar(title: const Text('Spelless English')),
      body: Column(
        children: [
          YoutubePlayer(controller: provider.controller),
          const SubtitleWidget(),
          Expanded(child: SubtitleListView(subtitles: provider.subtitles)),
        ],
      ),
    );
  }
}
