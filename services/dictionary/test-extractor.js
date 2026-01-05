const { getSubtitles } = require('youtube-caption-extractor');

async function test() {
    const videoId = 't6-fT0hjTvc';
    console.log(`Testing transcript for: ${videoId} using youtube-caption-extractor`);
    try {
        const subtitles = await getSubtitles({
            videoID: videoId,
            lang: 'en'
        });
        console.log(`Success! Fetched ${subtitles.length} chunks.`);
        console.log(JSON.stringify(subtitles.slice(0, 5), null, 2));
    } catch (error) {
        console.error(`Failed to fetch transcript: ${error.message}`);
        console.error(error);
    }
}

test();
