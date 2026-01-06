import 'package:flutter/material.dart';
import 'package:dio/dio.dart';
import '../models/subtitle.dart';

class LookupProvider extends ChangeNotifier {
  final _dio = Dio(
    BaseOptions(baseUrl: 'http://127.0.0.1:3001'),
  ); // Dictionary Service Port
  Map<String, dynamic>? _lastResult;
  bool _isLoading = false;
  bool _isVietnamese = false;

  Map<String, dynamic>? get lastResult => _lastResult;
  bool get isLoading => _isLoading;
  bool get isVietnamese => _isVietnamese;

  void toggleLanguage() {
    _isVietnamese = !_isVietnamese;
    notifyListeners();
  }

  Future<void> lookup(String word, String sentence) async {
    _isLoading = true;
    _lastResult = null;
    notifyListeners();

    try {
      final response = await _dio.post(
        '/v1/lookup',
        data: {'word': word, 'sentence': sentence},
      );

      _lastResult = response.data;
    } on DioException catch (e) {
      debugPrint('Lookup Dio error: ${e.message}');
    } catch (e) {
      debugPrint('Lookup error: $e');
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<List<Subtitle>> fetchTranscript(String videoId) async {
    try {
      final response = await _dio.get(
        '/v1/lookup/transcript',
        queryParameters: {'videoId': videoId},
      );

      if (response.data is! List) {
        debugPrint(
          'Expected List but got ${response.data.runtimeType}: ${response.data}',
        );
        return [];
      }
      final List data = response.data;
      return data
          .map(
            (json) => Subtitle(
              start: Duration(
                milliseconds: ((json['startTime'] ?? 0) * 1000).toInt(),
              ),
              end: Duration(
                milliseconds: ((json['endTime'] ?? 0) * 1000).toInt(),
              ),
              text: json['sentence'],
              textVi: json['sentenceVi'],
              tokens: (json['sentence'] as String)
                  .split(RegExp(r'\s+'))
                  .map(
                    (t) => Token(text: t.replaceAll(RegExp(r'[^\w\s\-]'), '')),
                  )
                  .toList(),
            ),
          )
          .toList();
    } on DioException catch (e) {
      debugPrint('Fetch transcript Dio error: ${e.type} - ${e.message}');
      if (e.response != null) {
        debugPrint('Response data: ${e.response?.data}');
        debugPrint('Response status: ${e.response?.statusCode}');
      }
      return [];
    } catch (e) {
      debugPrint('Fetch transcript unexpected error: $e');
      return [];
    }
  }
}
