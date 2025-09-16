const express = require('express')
const cors = require('cors')
const axios = require('axios')


const kakaoClientId = 'ff235554968b66b07d76bd66ea899142'
const redirectURI = 'http://127.0.0.1:5500'

const naverClientId = 'OdceyNG4j7QJixH43fav'
const naverClientSecret= '3Fbi6kzbPW'
const naverSecret = 'it_it_me'
let naverAccessToken = ''

const app = express()

app.use(cors({
    origin : ['http://localhost:3000','http://127.0.0.1:5500'],
    methods : ['OPTIONS','POST','GET','DELETE'],
    credentials: true
}))

app.use(express.json())

app.post('/kakao/login', (req, res) => {
    const authorizationCode = req.body.authorizationCode
    axios.post('https://kauth.kakao.com/oauth/token', {
        grant_type : 'authorization_code',
        client_id : kakaoClientId,
        redirect_uri : redirectURI,
        code : authorizationCode
    },
    { 
        headers : {'Content-Type': 'application/x-www-form-urlencoded;charset=utf-8'}
    })
    .then(response => {
        res.send(response.data);
    })
    
})

app.post('/naver/login', (req,res) => {
    const authorizationCode = req.body.authorizationCode
    axios.post(`https://nid.naver.com/oauth2.0/token?client_id=${naverClientId}&client_secret=${naverClientSecret}&grant_type=authorization_code&state=${naverSecret}&code=${authorizationCode}`)
    .then(response => {  
        const access_token = response.data.access_token;  // 네이버에서 반환받은 access_token
        res.send({ access_token })
        } ) // 잘가져옴.
    .catch(error => {
        console.error("❌ 정보 가져오기 실패:", error.response?.data || error.message);
        res.status(500).send({ error: '정보 조회 실패' });
    })
})



app.post('/kakao/userinfo',(req, res) => {
    const { kakaoAccessToken } = req.body

    //console.log('👉 accessToken 도착:', kakaoAccessToken)  // ✅ 로그로 토큰 확인

    axios.get('https://kapi.kakao.com/v2/user/me', {
        headers : {
            Authorization: `Bearer ${kakaoAccessToken}`,
            'Content-type': 'application/x-www-form-urlencoded;charset=utf-8'
        }
    })
    .then(response => {       
        res.json(response.data.properties);
    })
    .catch(error => {
        console.error("❌ 유저 정보 가져오기 실패:", error.response?.data || error.message);
        res.status(500).send({ error: '카카오 유저 정보 조회 실패' });
    });
});

app.post('/naver/userinfo',(req, res) => {
    const { naverAccessToken } = req.body;
    console.log('받은 네이버 Access Token:', naverAccessToken);  
    axios.get('https://openapi.naver.com/v1/nid/me', {
        headers : {
            Authorization: `Bearer ${naverAccessToken}`
        }
    })
    .then(response => {      
        console.log('server네이버 유저 정보:', response.data);  // 네이버 유저 정보 확인
        res.send(response.data.response);   // 유저 정보 반환
    })
    .catch(error => {
        console.error("❌ naver 유저 정보 가져오기 실패:", error.response?.data || error.message);
        res.status(500).send({ error: 'naver 유저 정보 조회 실패2' });
    });
});

app.delete('/kakao/logout', (req, res) => {
    const { kakaoAccessToken } = req.body 
    axios.post('https://kapi.kakao.com/v1/user/logout', {}, {
        headers: {
            Authorization: `Bearer ${kakaoAccessToken}`,
            'Content-Type': 'application/x-www-form-urlencoded;charset=utf-8'
        }
    })
   .then(response => {
        console.log('🔓 카카오 로그아웃 성공:', response.data)
        res.send('로그아웃 성공');
    })
    .catch(error => {
        console.error("❌ 카카오 로그아웃 실패:", error.response?.data || error.message);
        res.status(500).send({ error: '카카오 로그아웃 실패' });
    });
    
})
app.delete('/naver/logout', (req,res) => {
    const { naverAccessToken } = req.body 
    axios.post(`https://nid.naver.com/oauth2.0/token?grant_type=delete&client_id=${naverClientId}&client_secret=${naverClientSecret}&access_token=${naverAccessToken}&service_provider=NAVER`)
   .then(response => {
        console.log('🔓 네이버 로그아웃 성공:', response.data)
        res.send('로그아웃 성공');
    })
    .catch(error => {
        console.error("❌ 네이버 로그아웃 실패:", error.response?.data || error.message);
        res.status(500).send({ error: '네이버 로그아웃 실패' });
    });
})

app.listen( 3000, () => {
  console.log(`서버가 에서 실행 중입니다`);
});
