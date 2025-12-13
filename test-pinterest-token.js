// Test Pinterest token validity
const token = 'pina_AMASK7YXABQQOBIAGAAO2DFFDLVBPGYBACGSPKZG7MNUIRSODPFB3MQTQBR2AYKCVQHYWY7O5GXXOQHYEFFWWXPHGX5HSFQA';

const testBoardUrl = `https://api.pinterest.com/v5/boards/cakeW_/keen-eyes`;

console.log('Testing Pinterest token...');
console.log('Token:', token.substring(0, 10) + '...');
console.log('URL:', testBoardUrl);

fetch(testBoardUrl, {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  }
})
  .then(res => {
    console.log('Status:', res.status);
    return res.json();
  })
  .then(data => {
    console.log('Response:', JSON.stringify(data, null, 2));
  })
  .catch(err => {
    console.error('Error:', err.message);
  });
