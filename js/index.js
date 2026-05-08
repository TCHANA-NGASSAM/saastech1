window.addEventListener("load", () => {
  document.querySelector(".introCube").classList.remove("active");
  document.querySelector(".introImg").classList.remove("active");
  document.querySelector(".introText").classList.remove("active");
});

window.addEventListener("scroll", () => {
  const scrol = window.scrollY;
  
  if (scrol >= 600) {
    document.querySelector(".introImg2").classList.remove("active");
    document.querySelector(".introText2").classList.remove("active");
  }
  if (scrol >= 1100) {
    document.querySelector(".introImg3").classList.remove("active");
    document.querySelector(".introText3").classList.remove("active");
  }
});
