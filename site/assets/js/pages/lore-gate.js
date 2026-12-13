if (sessionStorage.getItem("hordeUnlocked") !== "true") {
  window.stop();
  document.documentElement.innerHTML = `
    <head>
      <title>Access Denied | DEMONIK</title>
      <style>
        body {
          background-color: #0a0a0a;
          color: #f5f5f5;
          font-family: "Oswald", sans-serif;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100vh;
          margin: 0;
          text-align: center;
          overflow: hidden;
        }
        h1 { color: #e50914; font-size: clamp(2rem, 5vw, 4rem); text-transform: uppercase; margin-bottom: 10px; }
        p { color: #a0a0a0; font-family: "Roboto", sans-serif; font-size: 1.2rem; }
        .hint {
          margin-top: 50px;
          font-size: 1.5rem;
          letter-spacing: 5px;
          color: #0a0a0a; /* Invisible against background */
          user-select: text;
        }
        .hint::selection { background-color: #e50914; color: #fff; }
        a {
          margin-top: 40px;
          color: #f5f5f5;
          text-decoration: none;
          border: 1px solid #333;
          padding: 10px 20px;
          transition: all 0.3s;
          font-family: "Roboto", sans-serif;
        }
        a:hover { background: #e50914; border-color: #e50914; }
      </style>
    </head>
    <body>
      <h1>The Archives are Sealed</h1>
      <p>You have strayed too far into the darkness.</p>
      <div class="hint" title="Only the ancient sequence can wake them.">▲ ▲ ▼ ▼ ◄ ► ◄ ► B A</div>
      <a href="index.html">Return to Safety</a>
    </body>
  `;
}
