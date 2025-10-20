const baseUrl = "https://tarmeezacademy.com/api/v1";

function setupUi() {
  const token = localStorage.getItem("token");

  let loginDiv = document.getElementById("login-div");
  let loggoutDiv = document.getElementById("logout-div");
  let addBtn = document.getElementById("add-btn");

  let formAddComment = document.getElementById("add-comment-div");

  if (token == null) {
    // user is guest(not logged in)
    loginDiv.style.display = "flex";
    loggoutDiv.style.display = "none";
    if (addBtn != null) {
      addBtn.style.display = "none";
    }

    if (formAddComment != null) {
      formAddComment.style.setProperty("display", "none", "important");
    }
  } else {
    // user is Logged
    loginDiv.style.display = "none";
    loggoutDiv.style.display = "flex";
    if (addBtn != null) {
      addBtn.style.display = "flex";
    }

    if (formAddComment != null) {
      formAddComment.style.setProperty("display", "flex", "important");
    }

    let user = getCurrentUser();
    // console.log(user);
    document.getElementById("nav-user").innerHTML = user.username;
    document.getElementById("img-user").src = user.profile_image;
  }
}

function handleLoginClicked() {
  toggleLoader(true);
  let userName = document.getElementById("username-input").value;
  let password = document.getElementById("password-input").value;
  const params = {
    username: userName,
    password: password,
  };
  axios
    .post(`${baseUrl}/login`, params)
    .then((response) => {
      // console.log(response.data);
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      const modal = document.getElementById("loginModal");
      const modalInstance = bootstrap.Modal.getInstance(modal);
      modalInstance.hide();
      setupUi();
      showAlert("Logged in Successfully", "success");
    })
    .catch((error) => {
      console.log(error);
      const message = error.response.data.message;
      showAlert(message, "danger");
    })
    .finally(() => {
      toggleLoader(false);
    });
}

function handleRegisterClicked() {
  toggleLoader(true);
  let name = document.getElementById("register-name-input").value;
  let userName = document.getElementById("register-username-input").value;
  let password = document.getElementById("register-password-input").value;
  let image = document.getElementById("register-image-input").files[0];

  const myFormData = new FormData();
  myFormData.append("name", name);
  myFormData.append("username", userName);
  myFormData.append("password", password);
  myFormData.append("image", image);

  axios
    .post(`${baseUrl}/register`, myFormData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    })
    .then((response) => {
      // console.log(response.data);
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      const modal = document.getElementById("registerModal");
      const modalInstance = bootstrap.Modal.getInstance(modal);
      modalInstance.hide();
      setupUi();
      showAlert("New User Registered Successfully", "success");
    })
    .catch((error) => {
      console.log(error);
      const message = error.response.data.message;
      //   showAlert(message, "danger");
      console.log(error.response.data.errors);
      let errs = error.response.data.errors;
      Object.keys(errs).forEach((key) => {
        console.log(`${key}: ${errs[key]}`);
        showAlert(errs[key], "danger");
      });
    })
    .finally(() => {
      toggleLoader(false);
    });
}

function handleLoggoutBtn() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  setupUi();
  showAlert("Logged out Successfully", "success");
  window.location.reload();
}

function showAlert(customMessage, customType = "success") {
  const alertContainer = document.getElementById("container-alert");

  const alertPlaceholder = document.createElement("div");
  alertContainer.appendChild(alertPlaceholder);

  const appendAlert = (message, type) => {
    const wrapper = document.createElement("div");
    wrapper.innerHTML = [
      `<div class="alert alert-${type} alert-dismissible d-flex align-items-center" role="alert">`,
      `   <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-check-circle-fill" viewBox="0 0 16 16">
            <path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0m-3.97-3.03a.75.75 0 0 0-1.08.022L7.477 9.417 5.384 7.323a.75.75 0 0 0-1.06 1.06L6.97 11.03a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-.01-1.05z"/>
           </svg>`,
      `   <div class="ms-2">${message}</div>`,

      "</div>",
    ].join("");

    alertPlaceholder.append(wrapper);
  };
  appendAlert(customMessage, customType);

  setTimeout(function () {
    // Get the Bootstrap Alert instance and close it
    const bsAlert = new bootstrap.Alert(alertPlaceholder);
    bsAlert.close();
  }, 4000);
}

function getCurrentUser() {
  let user = null;
  const storageUser = localStorage.getItem("user");
  if (storageUser !== null) {
    user = JSON.parse(storageUser);
  }
  return user;
}

/*------------  posts ------------*/
function createNewPost() {
  toggleLoader(true);
  let postId = document.getElementById("post-id-input").value;
  //   alert(postId);

  // return true (if user create new post) -- return false (if user update post)
  let isCreate = postId == null || postId == "";
  //   alert(isCreate);
  //   return;

  let postTitle = document.getElementById("post-title-input").value;
  let postBody = document.getElementById("post-body-input").value;
  let postImage = document.getElementById("post-image-input").files[0];
  const token = localStorage.getItem("token");

  const formData = new FormData();
  formData.append("title", postTitle);
  formData.append("body", postBody);
  formData.append("image", postImage);

  let url = ``;
  const headers = {
    "Content-Type": "multipart/form-data",
    authorization: `Bearer ${token}`,
  };

  if (isCreate) {
    url = `${baseUrl}/posts`;
  } else {
    url = `${baseUrl}/posts/${postId}`;
    formData.append("_method", "put");
  }

  axios
    .post(url, formData, {
      headers: headers,
    })
    .then((response) => {
      console.log(response.data);
      const modal = document.getElementById("create-post-modal");
      const modalInstance = bootstrap.Modal.getInstance(modal);
      modalInstance.hide();

      if (isCreate) {
        showAlert("New Post Has Been Created", "success");
      } else {
        showAlert("Update Post Successfully", "success");
      }

      getAllPosts();
    })
    .catch((error) => {
      console.log(error.response.data.message);
      let message = error.response.data.message;
      showAlert(message, "danger");
    })
    .finally(() => {
      toggleLoader(false);
    });
}

function editPostBtnClicked(postObject) {
  let post = JSON.parse(decodeURIComponent(postObject));
  // console.log(post);

  document.getElementById("post-modal-submit-btn").innerHTML = "Update";
  document.getElementById("post-id-input").value = post.id;
  document.getElementById("post-modal-title").innerHTML = "Edit Post";
  document.getElementById("post-title-input").value = post.title;
  document.getElementById("post-body-input").value = post.body;

  const postModal = new bootstrap.Modal(
    document.getElementById("create-post-modal"),
    {}
  );
  postModal.toggle();
}

function deletePostBtnClicked(postObject) {
  let post = JSON.parse(decodeURIComponent(postObject));
  // alert(post);

  document.getElementById("delete-post-modal-id").value = post.id;
  const postModal = new bootstrap.Modal(
    document.getElementById("delete-post-modal"),
    {}
  );
  postModal.toggle();
}

function confirmPostDelete() {
  toggleLoader(true);
  let postId = document.getElementById("delete-post-modal-id").value;
  const token = localStorage.getItem("token");
  let url = `${baseUrl}/posts/${postId}`;
  const headers = {
    "Content-Type": "multipart/form-data",
    authorization: `Bearer ${token}`,
  };

  axios
    .delete(url, {
      headers: headers,
    })
    .then((response) => {
      // console.log(response.data);

      const modal = document.getElementById("delete-post-modal");
      const modalInstance = bootstrap.Modal.getInstance(modal);
      modalInstance.hide();

      showAlert("Delete Post Successfully", "success");
      getAllPosts();
    })
    .catch((error) => {
      console.log(error.response.data.message);
      let message = error.response.data.message;
      showAlert(message, "danger");
    })
    .finally(() => {
      toggleLoader(false);
    });
}
function postclicked(postId) {
  // window.location = 'postDetails.html';
  // Page 1: Redirect with query string
  window.location.href = `postDetails.html?id=${postId}`;
}
function userClicked(userId) {
  window.location = `profile.html?userid=${userId}`;
}
// funtion to send params (id) for user logged in
function profileClicked() {
  const user = getCurrentUser();
  if (user != null) {
    const userId = user.id;
    window.location = `profile.html?userid=${userId}`;
  } else {
    showAlert("Unathonticated Please First Login", "danger");
  }
}

// function to Show or Hideen Loader
function toggleLoader(show = true) {
  if (show) {
    document.getElementById("loader").style.visibility = "visible";
  } else {
    document.getElementById("loader").style.visibility = "hidden";
  }
}

function addBtnClicked() {
  document.getElementById("post-modal-submit-btn").innerHTML = "Create";
  document.getElementById("post-id-input").value = "";
  document.getElementById("post-modal-title").innerHTML = "Create A New Post";
  document.getElementById("post-title-input").value = "";
  document.getElementById("post-body-input").value = "";

  const postModal = new bootstrap.Modal(
    document.getElementById("create-post-modal"),
    {}
  );
  postModal.toggle();
}
