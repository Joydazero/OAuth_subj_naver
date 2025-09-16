

const kakaoLoginButton = document.querySelector('#kakao')
const naverLoginButton = document.querySelector('#naver')
const userImage = document.querySelector('img')
const userName = document.querySelector('#user_name')
const logoutButton = document.querySelector('#logout_button')

const kakaoClientId = 'ff235554968b66b07d76bd66ea899142'
const redirectURI = 'http://127.0.0.1:5500'
let kakaoAccessToken = ''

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
    
    axios.post("http://localhost:3000/kakao/login", { authorizationCode })
    .then(res => {
        kakaoAccessToken = res.data.access_token;
        axios.post('http://localhost:3000/kakao/userinfo',{ kakaoAccessToken })       
        .then( res => renderUserinfo(res.data.profile_image, res.data.nickname)) 
        .catch(err => {
            console.error('❌ 유저 정보 요청 실패:', err.response?.data || err.message)
        })
    })
}
logoutButton.onclick = () => {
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
}