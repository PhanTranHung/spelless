const { GoogleGenerativeAI } = require('@google/generative-ai');

async function test() {
    const apiKey = process.env.GEMINI_API_KEY || '';
    const genAI = new GoogleGenerativeAI(apiKey);

    try {
        const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });
        const result = await model.generateContent('Hello');
        console.log('Success with gemini-flash-latest');
        console.log(result.response.text());
    } catch (error) {
        console.error('Failed with gemini-flash-latest:', error.message);
    }
}

test();
