import { Link } from "../lib/router";

export function NotFound() {
  return (
    <main className="not-found" id="main">
      <div className="container not-found__inner">
        <p className="eyebrow">
          <span>404</span> NG TAKE <em>Cut. Again.</em>
        </p>
        <div className="not-found__frame" aria-hidden="true">
          <span className="not-found__slate-top">
            <i />
            <i />
            <i />
            <i />
            <i />
          </span>
          <strong>404</strong>
          <span className="not-found__slate-bottom">SCENE MISSING · TAKE 01</span>
        </div>
        <h1 className="not-found__title">
          这一镜，<span>没拍成。</span>
        </h1>
        <p className="not-found__lead">
          你要找的页面不在时间线上。也许它被剪掉了，或者地址里多了一个字符。
        </p>
        <div className="not-found__actions">
          <Link to="/" className="btn btn--ink">
            回到开头
            <span aria-hidden="true">+</span>
          </Link>
          <Link to="/docs/overview" className="btn btn--ghost">
            翻阅手册
          </Link>
        </div>
      </div>
    </main>
  );
}
