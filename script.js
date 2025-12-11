// LOAD DATA (from localStorage or default)
// ------------------------------------
let reels = JSON.parse(localStorage.getItem("reelsData")) || [
    { video: "Boysdance.mp4", likesCount: 100, isLiked: false, commentCount: 312, shareCount: 51, isFollowed: false, caption: "Stage Winners ❤❤❤", username: "Desi Boys", userProfile: "https://images.pexels.com/photos/614810/pexels-photo-614810.jpeg", isMuted: false },
    { video: "jjk.mp4", likesCount: 9800, isLiked: true, commentCount: 145, shareCount: 29, isFollowed: true, caption: "Mahito voice artrist was in another world...", username: "Animex", userProfile: "https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg", isMuted: true },
    { video: "shinydance.mp4", likesCount: 43210, isLiked: false, commentCount: 902, shareCount: 118, isFollowed: true, caption: "shiny dance #trendsongs # insta #reels", username: "TwinSiblings", userProfile: "https://images.pexels.com/photos/1704488/pexels-photo-1704488.jpeg", isMuted: false },
    { video: "tatyavinchu.mp4", likesCount: 7200, isLiked: false, commentCount: 78, shareCount: 17, isFollowed: false, caption: "Tatya Vinchuuuuuuu", username: "Meme_Lord", userProfile: "https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg", isMuted: true },
    { video: "India.mp4", likesCount: 30110, isLiked: true, commentCount: 402, shareCount: 60, isFollowed: true, caption: "Beauty of India #india #beauty #nature", username: "OurLove.Indiaj", userProfile: "https://images.pexels.com/photos/91227/pexels-photo-91227.jpeg", isMuted: false }
];

// Save to storage
function saveData() {
    localStorage.setItem("reelsData", JSON.stringify(reels));
}

// ------------------------------------
// ROOT
// ------------------------------------
const allReels = document.querySelector(".all-reels");

// ------------------------------------
// RENDER UI
// ------------------------------------
function addData() {
    let html = "";

    reels.forEach((elem, idx) => {
        html += `
        <div class="reel">
            <video playsinline webkit-playsinline ${elem.isMuted ? "muted" : ""} loop src="${elem.video}"></video>

            <div class="bottom">
                <div class="user">
                    <img src="${elem.userProfile}" alt="">
                    <h4>@${elem.username}</h4>
                    <button class="follow-btn" id="${idx}">
                        ${elem.isFollowed ? "Following" : "Follow"}
                    </button>
                </div>
                <div class="caption"><p>${elem.caption}</p></div>
            </div>

            <div class="right">
                <div class="like-btn" id="${idx}">
                    <h5>${elem.isLiked ? '<i class="ri-heart-3-fill" style="color:red"></i>' : '<i class="ri-heart-3-line"></i>'}</h5>
                    <h6 class="like-count">${elem.likesCount}</h6>
                </div>

                <div class="comment-btn">
                    <h5><i class="ri-chat-1-line"></i></h5>
                    <h6>${elem.commentCount}</h6>
                </div>

                <div class="share-btn">
                    <h5><i class="ri-share-forward-line"></i></h5>
                    <h6>${elem.shareCount}</h6>
                </div>

                <div class="volume-btn" id="vol-${idx}">
                    <h5>${elem.isMuted ? '<i class="ri-volume-mute-fill"></i>' : '<i class="ri-volume-up-fill"></i>'}</h5>
                </div>

                <div class="menu-btn">
                    <h5><i class="ri-more-2-fill"></i></h5>
                </div>
            </div>
        </div>`;
    });

    allReels.innerHTML = html;
}

// ------------------------------------
// PLAY ONLY VISIBLE REEL
// ------------------------------------
let observer;

function playOne() {
    if (observer) observer.disconnect();

    const reelsDOM = document.querySelectorAll(".reel");

    observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const reel = entry.target;
            const video = reel.querySelector("video");
            const idx = [...reelsDOM].indexOf(reel);

            if (!video) return;

            if (entry.isIntersecting && entry.intersectionRatio > 0.6) {
                pauseOthers(video);

                let playPromise = video.play();
                if (playPromise) {
                    playPromise.catch(() => {
                        video.muted = true;
                        reels[idx].isMuted = true;
                        saveData();
                        updateVolumeIcon(idx);
                        video.play();
                    });
                }
            } else {
                video.pause();
            }
        });
    }, { threshold: [0.1, 0.6, 0.9] });

    reelsDOM.forEach(r => observer.observe(r));
}

function pauseOthers(current) {
    document.querySelectorAll("video").forEach(v => {
        if (v !== current) {
            v.pause();
        }
    });
}

// ------------------------------------
// UPDATE ONLY CLICKED ELEMENTS
// ------------------------------------
allReels.addEventListener("click", (e) => {

    // LIKE
    let like = e.target.closest(".like-btn");
    if (like) {
        let id = like.id;
        reels[id].isLiked = !reels[id].isLiked;
        reels[id].likesCount += reels[id].isLiked ? 1 : -1;
        saveData();

        // update UI quickly
        like.querySelector("h5").innerHTML =
            reels[id].isLiked
                ? '<i class="ri-heart-3-fill" style="color:red"></i>'
                : '<i class="ri-heart-3-line"></i>';

        like.querySelector(".like-count").textContent = reels[id].likesCount;
        return;
    }

    // FOLLOW
    let follow = e.target.closest(".follow-btn");
    if (follow) {
        let id = follow.id;
        reels[id].isFollowed = !reels[id].isFollowed;
        saveData();
        follow.textContent = reels[id].isFollowed ? "Following" : "Follow";
        return;
    }

    // VOLUME
    let vol = e.target.closest(".volume-btn");
    if (vol) {
        let id = vol.id.split("-")[1];

        reels[id].isMuted = !reels[id].isMuted;
        saveData();

        const video = document.querySelectorAll(".reel")[id].querySelector("video");
        video.muted = reels[id].isMuted;

        updateVolumeIcon(id);
        return;
    }
});

function updateVolumeIcon(id) {
    const volBtn = document.querySelector(`#vol-${id}`);
    volBtn.innerHTML = `<h5>${reels[id].isMuted
        ? '<i class="ri-volume-mute-fill"></i>'
        : '<i class="ri-volume-up-fill"></i>'}</h5>`;
}

// ------------------------------------
// INIT
// ------------------------------------
function init() {
    addData();
    playOne();
}

document.addEventListener("DOMContentLoaded", init);
init();















