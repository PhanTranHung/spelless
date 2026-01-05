import 'package:flutter/material.dart';
import 'package:dio/dio.dart';

class EventsProvider extends ChangeNotifier {
  final _dio = Dio(
    BaseOptions(baseUrl: 'http://localhost:3002'),
  ); // Learning Service Port
  final String _userId = 'dummy-user-id'; // To be replaced with actual auth

  Future<void> reportEvent(
    String eventType,
    Map<String, dynamic> payload,
  ) async {
    try {
      await _dio.post(
        '/v1/events',
        data: {'userId': _userId, 'eventType': eventType, 'payload': payload},
      );
    } catch (e) {
      debugPrint('Event reporting error: $e');
    }
  }

  void saveWord(String word) {
    reportEvent('WORD_SAVE', {'word': word});
  }

  void markKnown(String word) {
    reportEvent('WORD_KNOWN', {'word': word});
  }

  void tapWord(String word, String sentence) {
    reportEvent('WORD_TAP', {'word': word, 'sentence': sentence});
  }
}
