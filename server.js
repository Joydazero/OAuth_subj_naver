const express = require('express')
const cors = require('cors')
const axios = require('axios')


const kakaoClientId = 'ff235554968b66b07d76bd66ea899142'
const redirectURI = 'http://127.0.0.1:5500'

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

app.post('/kakao/userinfo',(req, res) => {
    const { kakaoAccessToken } = req.body

    console.log('👉 accessToken 도착:', kakaoAccessToken)  // ✅ 로그로 토큰 확인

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


app.listen( 3000, () => {
  console.log(`서버가 에서 실행 중입니다`);
});
