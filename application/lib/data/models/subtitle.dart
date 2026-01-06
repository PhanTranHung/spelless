class Subtitle {
  final Duration start;
  final Duration end;
  final String text;
  final String? textVi;
  final List<Token> tokens;

  Subtitle({
    required this.start,
    required this.end,
    required this.text,
    this.textVi,
    required this.tokens,
  });

  factory Subtitle.fromJson(Map<String, dynamic> json) {
    return Subtitle(
      start: Duration(milliseconds: (json['start'] * 1000).toInt()),
      end: Duration(milliseconds: (json['end'] * 1000).toInt()),
      text: json['text'],
      tokens: (json['text'] as String)
          .split(RegExp(r'\s+'))
          .map((t) => Token(text: t.replaceAll(RegExp(r'[^\w\s\-]'), '')))
          .toList(),
    );
  }
}

class Token {
  final String text;
  final bool isClickable;

  Token({required this.text, this.isClickable = true});
}
