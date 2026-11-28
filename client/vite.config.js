import { defineconfig } from "vite";
import react from "@vite/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineconfig({
  plugins : [ react() , tailwindcss()],
});