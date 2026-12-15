
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Sparkles,
  FileText,
  Users,
  CheckCircle2,
} from "lucide-react";

import { Brand } from "./Navbar";
import "../styles/auth.css";

export default function AuthLayout({ children }) {
  return (
    <main className="sa-layout">

      <section className="sa-visual">

        <Brand />

        <div className="sa-visual-content">

          <div className="sa-eyebrow">
            <Sparkles size={18} />
            YOUR SPACE TO CREATE
          </div>

          <h1>
            Great ideas need
            <br />
            <em>a little space.</em>
          </h1>

          <p>
            One workspace for your ideas, documents
            and the people you build with.
          </p>

          <div className="sa-art">

            <div className="sa-paper">

              <div className="sa-paper-heading">
                <div className="sa-paper-icon">
                  <FileText size={24} />
                </div>
                <div>
                  <small>MY WORKSPACE</small>
                  <h3>Our next big idea</h3>
                </div>
              </div>

              <div className="sa-line" />
              <div className="sa-line" />
              <div className="sa-line short" />

              <div className="sa-paper-note">
                <CheckCircle2 size={19} />
                Make every idea count.
              </div>

            </div>

            <div className="sa-floating">

              <div className="sa-paper-icon">
                <Users size={22} />
              </div>

              <div>
                <strong>Working together</strong>
                <small>Ideas in sync</small>
              </div>

            </div>

          </div>

        </div>

        <div className="sa-visual-footer">
          Create freely. Collaborate naturally.
        </div>

      </section>

      <section className="sa-form-section">

        <Link to="/" className="sa-back">
          <ArrowLeft size={19} />
          Back to home
        </Link>

        <div className="sa-form-container">
          {children}
        </div>

        <div className="sa-footer">
          © {new Date().getFullYear()} SyncSpace
        </div>

      </section>

    </main>
  );
}
