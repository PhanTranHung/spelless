import { YoutubeTranscript } from 'youtube-transcript';

async function test() {
    const videoId = 't6-fT0hjTvc';
    console.log(`Testing transcript for: ${videoId}`);
    try {
        const transcript = await YoutubeTranscript.fetchTranscript(videoId, { lang: 'en' });
        console.log(`Success! Fetched ${transcript.length} chunks.`);
        console.log(JSON.stringify(transcript.slice(0, 5), null, 2));
    } catch (error) {
        console.error(`Failed to fetch transcript: ${error.message}`);
        console.error(error);
    }
}

test();
