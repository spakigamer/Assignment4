import googleIt from 'google-it';

async function testIG() {
    try {
        const results = await googleIt({ query: 'site:instagram.com "skincare" India' });
        console.log(JSON.stringify(results, null, 2));
    } catch(e) {
        console.error(e.message);
    }
}
testIG();
