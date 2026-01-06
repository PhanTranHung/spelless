# Flutter Mobile Application Documentation

The Spelless mobile application is built with **Flutter**, providing a smooth and interactive experience for English learners.

## 📱 Features

- **YouTube Integration**: Seamlessly plays YouTube videos using `youtube_player_iframe`.
- **Smart Subtitles**: Displays interactive subtitles. Users can click on any word to get an instant, context-aware translation.
- **Bilingual Support**: Toggle between English and Vietnamese translations for both sentences and specific words.
- **Contextual Lookup**: Uses the Backend's AI-powered lookup to explain word meanings exactly as they are used in the video.

## 🏗 Architecture

The app follows a **Provider-based State Management** pattern to ensure a clean separation between data and UI.

### Key Providers:
- `YoutubePlayerProvider`: Manages the video playback state, synchronization with subtitles, and controller initialization.
- `LookupProvider`: Handles API interactions for word definitions, transcripts, and language toggling.
- `EventsProvider`: Manages user interactions and learning event tracking.

### Core UI Components:
- `SubtitleWidget`: A specialized widget that renders interactive subtitles over or under the video.
- `SubtitleListView`: A scrollable list allowing users to navigate the video via its transcript.

## 📦 Key Dependencies

- `youtube_player_iframe`: For embedding and controlling YouTube videos.
- `provider`: For reactive state management.
- `http`: For communication with the backend services.

## 🛠 Setup & Run

1. Ensure you have Flutter installed (`flutter doctor`).
2. Navigate to the `/application` directory.
3. Install dependencies:
   ```bash
   flutter pub get
   ```
4. Run the application:
   ```bash
   flutter run
   ```

> [!NOTE]
> Make sure the Backend services are running and accessible from your device or emulator (check `baseUrl` in `lib/data/providers`).
