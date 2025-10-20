setupUi();
getUser();
getAllPosts();

function currentUserId() {
  // Get the query string from the URL
  const queryString = window.location.search;

  // Create a URLSearchParams object
  const urlParams = new URLSearchParams(queryString);

  // Retrieve individual parameters
  const userId = urlParams.get("userid");

  return userId;
}

function getUser() {
  toggleLoader(true);
  const id = currentUserId();

  axios
    .get(`${baseUrl}/users/${id}`)
    .then((respone) => {
      // console.log(respone.data);
      let user = respone.data.data;

      document.getElementById("main-info-image").src = user.profile_image;
      document.getElementById("main-info-email").innerHTML = user.email;
      document.getElementById("main-info-name").innerHTML = user.name;
      document.getElementById("main-info-username").innerHTML = user.username;
      document.getElementById(
        "name-user-posts"
      ).innerHTML = `${user.username}’s`;

      // posts & Comments count
      document.getElementById("posts-count").innerHTML = user.posts_count;
      document.getElementById("comments-count").innerHTML = user.comments_count;
    })
    .catch((error) => {
      // console.log(error.response.data.message);
      let message = error.response.data.message;
      showAlert(message, "danger");
    })
    .finally(() => {
      toggleLoader(false);
    });
}

function getAllPosts() {
  toggleLoader(true);
  const id = currentUserId();

  let postsContainer = document.getElementById("user-posts");
  axios
    .get(`${baseUrl}/users/${id}/posts`)
    .then((response) => {
      // handle success
      console.log("all posts", response.data.data);

      let posts = response.data.data;
      postsContainer.innerHTML = "";

      for (post of posts) {
        // show or Hide Edit button
        let user = getCurrentUser();
        let isMyPOst = user != null && post.author.id == user.id;

        let editBtnContent = ``;
        if (isMyPOst) {
          editBtnContent = `
         <button onclick="deletePostBtnClicked('${encodeURIComponent(
           JSON.stringify(post)
         )}')" class="btn btn-danger  float-end">Delete</button>
         <button onclick="editPostBtnClicked('${encodeURIComponent(
           JSON.stringify(post)
         )}')" class="btn btn-secondary me-2 float-end">Edit</button>
        `;
        }

        let card = `
        <div class="card shadow-sm my-4">
        <div class="card-header">
        <img
            class="img-fluid rounded-circle border-2 me-2"
            
            src=${post.author.profile_image}
            alt=""
        />
        <b class="fw-bold mb-0">${
          post.author.username != null ? post.author.username : "@abc"
        }</b>
        ${editBtnContent}
        </div>
        <div class="card-body st-cursor" onclick="postclicked(${post.id})">
        <img
            src=${post.image}
            class="card-img-top img-fluid w-100"
            alt="..."
            loading="lazy"
        />
        <h6 class="text-black-50 mt-2">${post.created_at}</h6>
        <h5 class="card-title text-capitalize">${
          post.title != null ? post.title : ""
        }</h5>
        <p class="card-text lh-sm">
            ${post.body}
        </p>
        <hr />
        <div>
            <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            fill="currentColor"
            class="bi bi-pen"
            viewBox="0 0 16 16"
            >
            <path
                d="m13.498.795.149-.149a1.207 1.207 0 1 1 1.707 1.708l-.149.148a1.5 1.5 0 0 1-.059 2.059L4.854 14.854a.5.5 0 0 1-.233.131l-4 1a.5.5 0 0 1-.606-.606l1-4a.5.5 0 0 1 .131-.232l9.642-9.642a.5.5 0 0 0-.642.056L6.854 4.854a.5.5 0 1 1-.708-.708L9.44.854A1.5 1.5 0 0 1 11.5.796a1.5 1.5 0 0 1 1.998-.001m-.644.766a.5.5 0 0 0-.707 0L1.95 11.756l-.764 3.057 3.057-.764L14.44 3.854a.5.5 0 0 0 0-.708z"
            />
            </svg>
            <span class="d-inline-block mb-2">(${
              post.comments_count
            }) Comments </span>
            <span id="post-tags-${
              post.id
            }" class="d-flex flex-column gap-2 d-sm-inline-flex  flex-sm-row">
                
            </span>

        </div>
        </div>
    </div>

    `;
        postsContainer.innerHTML += card;
        document.getElementById(`post-tags-${post.id}`).innerHTML = "";
        for (tag of post.tags) {
          // console.log(tag.name);
          let tagsContent = `
        <button class="btn btn-sm rounded-pill bg-secondary text-white ">#${tag.name}</button>
        `;
          document.getElementById(`post-tags-${post.id}`).innerHTML +=
            tagsContent;
        }
      }
    })
    .catch((error) => {
      // handle error
      // console.log(error.response.data.message);
      let message = error.response.data.message;
      showAlert(message, "danger");
    })
    .finally(() => {
      toggleLoader(false);
    });
}

function showOrHideAddBtn() {
  let userIdClicked = currentUserId();
  let user = getCurrentUser(); //user
  let userId = "";
  if (user != null) {
    userId = user.id;
  }

  if (userIdClicked == userId) {
    document.getElementById("add-btn").style.display = "flex";
  } else {
    document.getElementById("add-btn").style.display = "none";
  }
}

showOrHideAddBtn();
