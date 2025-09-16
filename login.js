

const kakaoLoginButton = document.querySelector('#kakao')
const naverLoginButton = document.querySelector('#naver')
const userImage = document.querySelector('img')
const userName = document.querySelector('#user_name')
const logoutButton = document.querySelector('#logout_button')

const kakaoClientId = 'ff235554968b66b07d76bd66ea899142'
const redirectURI = 'http://127.0.0.1:5500'
let kakaoAccessToken = ''

const naverClientId = 'OdceyNG4j7QJixH43fav'
const naverClientSecret= '3Fbi6kzbPW'
const naverSecret = 'it_it_me'
let naverAccessToken = ''

let currentOAuthService = ''

function renderUserinfo(imgUrl, name) {
    userImage.src =  imgUrl
    userName.textContent = name
}

kakaoLoginButton.onclick = () => {
    location.href = `https://kauth.kakao.com/oauth/authorize?client_id=${kakaoClientId}&redirect_uri=${redirectURI}&response_type=code`

}

window.onload = () =>{


    const url = new URL(location.href)
    const urlParams = url.searchParams
    const authorizationCode = urlParams.get('code')    
    const naverState = urlParams.get('state')


    if( authorizationCode){
        if (naverState){
            console.log('네이버2');
             axios.post("http://localhost:3000/naver/login", { authorizationCode })
            .then(res => {
                //console.log('네이버 로그인 후 받은 응답:', res.data); // 여기서 응답 확인
                naverAccessToken = res.data.access_token; // 토큰 저장
                //console.log('저장된 naverAccessToken:', naverAccessToken); 
                //

                    return axios.post('http://localhost:3000/naver/userinfo', { naverAccessToken })                   
                    .then( res =>  { 
                        renderUserinfo(res.data.profile_image, res.data.name)
                        currentOAuthService = 'naver'
                    }) 
                    .catch(error => {
                        // 네이버 API에서 발생한 에러 로그 출력
                        console.error("❌ 네이버 유저 정보 가져오기 실패:", error.response?.data || error.message);
                        res.status(500).send({ error: '네이버 유저 정보 조회 실패2' });
                    });

            })
            .catch(err => {
                console.error('❌ 네이버 로그인 실패:', err.response?.data || err.message);
            });
        }else{
             axios.post("http://localhost:3000/kakao/login", { authorizationCode })
            .then(res => {
                kakaoAccessToken = res.data.access_token;
                return axios.post('http://localhost:3000/kakao/userinfo',{ kakaoAccessToken })       
                .then( res => { renderUserinfo(res.data.profile_image, res.data.nickname)
                    currentOAuthService = 'kakao'
                }) 
                .catch(err => {
                    console.error('❌ 유저 정보 요청 실패:', err.response?.data || err.message)
                })
            })
        }

    }

    


}
logoutButton.onclick = () => {
    if ( currentOAuthService === 'kakao'){
        axios.delete('http://localhost:3000/kakao/logout', {
        data: { kakaoAccessToken } 
        })
        .then( res => { 
            console.log(res.data)
            renderUserinfo('','')
        })
        .catch(err => {
            console.error('❌ 로그아웃 요청 실패:', err.response?.data || err.message)
        })
    }else if(currentOAuthService === 'naver'){

        axios.delete('http://localhost:3000/naver/logout', {
            data: { naverAccessToken } 
        })
        .then( res => { 
            console.log(res.data)
            renderUserinfo('','')
        })
        .catch(err => {
            console.error('❌ 로그아웃 요청 실패:', err.response?.data || err.message)
        })

    }
    
}

naverLoginButton.onclick = () => {
    location.href = `https://nid.naver.com/oauth2.0/authorize?client_id=${naverClientId}&response_type=code&redirect_uri=${redirectURI}&state=${naverSecret}`
}