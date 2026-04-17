import React from "react";
import ReactDOM from "react-dom/client";
import "bootstrap/dist/js/bootstrap.min.js";
import { RouterProvider } from "react-router-dom";
import AppProviders from "./app/providers/AppProviders.jsx";
import router from "./app/router/index.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AppProviders>
        <RouterProvider router={router} />
    </AppProviders>
  </React.StrictMode>
);
