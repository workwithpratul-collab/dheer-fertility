import { $ } from "./dom.js";
/** Somebody walked in: this page is swapped for the weather, and is no longer behind the Back button. */
export const leave = () => $(".leave")?.addEventListener("click", () => {
  document.documentElement.style.display = "none";
  document.title = " ";
  location.replace("https://www.google.com/search?q=weather+today");
});
