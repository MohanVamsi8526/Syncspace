
import { useState } from "react";
import { Link } from "react-router-dom";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

import {
  ArrowUpRight,
  ArrowDown,
  ArrowRight,
  Sparkles,
  Users,
  FileText,
  FolderOpen,
  ShieldCheck,
  PenLine,
  Check,
  MousePointer2,
  MessageSquare,
  Layers3,
  GraduationCap,
  Code2,
  BriefcaseBusiness,
  Lightbulb,
  Lock,
  Zap,
  Globe2,
  ChevronRight,
} from "lucide-react";

import Navbar, { Brand } from "../components/Navbar";
import Reveal from "../components/Reveal";
import WorkspacePreview from "../components/WorkspacePreview";

const features = [
  {
    icon: Users,
    title: "Think together.",
    label: "REAL-TIME COLLABORATION",
    description:
      "Bring everyone into the same document. Exchange ideas, collaborate and build something meaningful together.",
    theme: "sage",
    type: "collaboration",
  },
  {
    icon: PenLine,
    title: "Write without limits.",
    label: "RICH DOCUMENT EDITOR",
    description:
      "From quick notes to detailed project plans, give every idea the space and structure it deserves.",
    theme: "peach",
    type: "editor",
  },
  {
    icon: FolderOpen,
    title: "Everything in its place.",
    label: "CONNECTED WORKSPACE",
    description:
      "Organize your documents, capture important decisions and spend less time searching for information.",
    theme: "lilac",
    type: "folders",
  },
  {
    icon: ShieldCheck,
    title: "Share with confidence.",
    label: "ACCESS MANAGEMENT",
    description:
      "Choose who can view or edit your documents, keeping collaboration flexible and controlled.",
    theme: "butter",
    type: "sharing",
  },
];

const useCases = [
  {
    icon: BriefcaseBusiness,
    name: "Product teams",
    title: "Turn strategy into shared action.",
    description:
      "Bring your roadmaps, product requirements and important decisions together in a single connected workspace.",
    documents: [
      "Product roadmap",
      "Feature requirements",
      "Team meeting notes",
    ],
    theme: "sage",
  },
  {
    icon: Code2,
    name: "Developers",
    title: "Build better. Document smarter.",
    description:
      "Keep engineering knowledge accessible, collaborate on technical decisions and organize everything your team is building.",
    documents: [
      "System architecture",
      "API documentation",
      "Sprint planning",
    ],
    theme: "peach",
  },
  {
    icon: GraduationCap,
    name: "Students",
    title: "Learn and create together.",
    description:
      "Organize your study material, collaborate on group assignments and bring your research into one shared space.",
    documents: [
      "Semester notes",
      "Group assignments",
      "Research projects",
    ],
    theme: "lilac",
  },
  {
    icon: Lightbulb,
    name: "Individuals",
    title: "Give every idea a home.",
    description:
      "Capture inspiration, plan your next project and create a personal workspace that grows with your ideas.",
    documents: [
      "Personal journal",
      "Project ideas",
      "Weekly planning",
    ],
    theme: "butter",
  },
];

function PrimaryButton({ children }) {
  return (
    <Link to="/register" className="sx-button sx-primary">
      {children}
      <span className="sx-button-icon">
        <ArrowUpRight size={21} />
      </span>
    </Link>
  );
}

function SectionLabel({ number, children }) {
  return (
    <div className="sx-section-label">
      <span>{number}</span>
      <i />
      {children}
    </div>
  );
}

function FeatureArtwork({ type }) {
  if (type === "collaboration") {
    return (
      <div className="sx-feature-art sx-art-sage">
        <div className="sx-art-person">
          <span className="sx-avatar olive">A</span>
          <div>
            <strong>Alex Morgan</strong>
            <small>Editing project vision</small>
          </div>
          <span className="sx-editing-tag">Editing</span>
        </div>

        <div className="sx-art-person second">
          <span className="sx-avatar peach">M</span>
          <div>
            <strong>Maya Chen</strong>
            <small>Adding new ideas</small>
          </div>
          <span className="sx-typing">
            <i /><i /><i />
          </span>
        </div>

        <div className="sx-art-caption">
          <Users size={15} />
          Better ideas, together.
        </div>
      </div>
    );
  }

  if (type === "editor") {
    return (
      <div className="sx-feature-art sx-art-peach">
        <div className="sx-mini-editor">
          <div className="sx-mini-toolbar">
            <b>B</b>
            <em>I</em>
            <u>U</u>
            <span>H1</span>
            <span>☰</span>
          </div>

          <h3>
            Make every
            <br />
            <em>word count.</em>
          </h3>

          <div className="sx-art-line" />
          <div className="sx-art-line short" />

          <span className="sx-editor-mini-label">
            Your ideas, beautifully expressed.
          </span>
        </div>
      </div>
    );
  }

  if (type === "folders") {
    return (
      <div className="sx-feature-art sx-art-lilac">
        {[
          "Product strategy",
          "Engineering notes",
          "Meeting documents",
        ].map((name, index) => (
          <div
            className="sx-art-file"
            key={name}
            style={{ "--file-index": index }}
          >
            <span>
              {index === 0
                ? <FolderOpen size={20} />
                : <FileText size={20} />}
            </span>
            <strong>{name}</strong>
            <ChevronRight size={17} />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="sx-feature-art sx-art-butter">
      <div className="sx-permission-card">
        <div className="sx-permission-title">
          <Lock size={18} />
          <strong>Document access</strong>
        </div>

        <div className="sx-art-person">
          <span className="sx-avatar olive">A</span>
          <strong>Alex Morgan</strong>
          <small>Can edit</small>
        </div>

        <div className="sx-art-person">
          <span className="sx-avatar peach">M</span>
          <strong>Maya Chen</strong>
          <small>Can view</small>
        </div>

        <div className="sx-permission-footer">
          <ShieldCheck size={16} />
          You're in control.
        </div>
      </div>
    </div>
  );
}

export default function Landing() {
  const [activeCase, setActiveCase] = useState(0);
  const reduceMotion = useReducedMotion();

  const currentCase = useCases[activeCase];
  const CaseIcon = currentCase.icon;

  const heroAnimation = {
    hidden: { opacity: 0, y: 35 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div className="sx-site">
      <Navbar />

      {/* SECTION 01 — HERO */}

      <section className="sx-hero" id="home">
        <div className="sx-hero-pattern" />

        <div className="sx-container">

          <motion.div
            className="sx-hero-copy"
            initial={reduceMotion ? false : "hidden"}
            animate="visible"
            transition={{
              staggerChildren: reduceMotion ? 0 : 0.12,
            }}
          >
            <motion.div
              variants={heroAnimation}
              className="sx-announcement"
            >
              <span className="sx-announcement-icon">
                <Sparkles size={17} />
              </span>

              A new space for working together

              <ArrowRight size={16} />
            </motion.div>

            <motion.h1
              variants={heroAnimation}
              transition={{ duration: 0.9 }}
            >
              Where great ideas
              <br />
              <em>come together.</em>
            </motion.h1>

            <motion.p
              variants={heroAnimation}
              className="sx-hero-description"
            >
              Meet SyncSpace — a thoughtfully connected
              workspace for your documents, your people
              and everything you're building together.
              Create freely. Collaborate naturally.
              Make every idea count.
            </motion.p>

            <motion.div
              variants={heroAnimation}
              className="sx-hero-actions"
            >
              <PrimaryButton>
                Create your workspace
              </PrimaryButton>

              <a href="#product" className="sx-button sx-secondary">
                Explore the experience
                <ArrowDown size={19} />
              </a>
            </motion.div>

            <motion.div
              variants={heroAnimation}
              className="sx-hero-benefits"
            >
              {[
                "Simple by design",
                "Built for collaboration",
                "Made for your ideas",
              ].map((item) => (
                <span key={item}>
                  <Check size={15} />
                  {item}
                </span>
              ))}
            </motion.div>
          </motion.div>

          <Reveal direction="scale" delay={0.15}>
            <div className="sx-hero-stage">

              <div className="sx-stage-heading">
                <span>
                  <Sparkles size={15} />
                  YOUR IDEAS IN MOTION
                </span>
                <span>01 — THE CONNECTED WORKSPACE</span>
              </div>

              <WorkspacePreview />

              <div className="sx-floating-card sx-floating-left">
                <div className="sx-floating-icon">
                  <MessageSquare size={21} />
                </div>
                <div>
                  <strong>Ideas in motion.</strong>
                  <small>Every voice matters.</small>
                </div>
              </div>

              <div className="sx-floating-card sx-floating-right">
                <div className="sx-avatars">
                  <span className="sx-avatar olive">A</span>
                  <span className="sx-avatar peach">M</span>
                </div>
                <div>
                  <strong>Working together</strong>
                  <small>Collaboration preview</small>
                </div>
              </div>

              <div className="sx-stage-footer">
                <span>DESIGNED FOR COLLECTIVE THINKING</span>
                <span>
                  Try editing the document above
                  <ArrowUpRight size={15} />
                </span>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="sx-product-strip">
              {[
                [Users, "Collaborative by nature"],
                [PenLine, "Creative by design"],
                [Layers3, "Everything connected"],
                [ShieldCheck, "Sharing made simple"],
              ].map(([Icon, text]) => (
                <div key={text}>
                  <Icon size={23} />
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* SECTION 02 — PRODUCT EXPERIENCE */}

      <section id="product" className="sx-product-section">
        <div className="sx-container">

          <div className="sx-section-intro sx-split-intro">
            <Reveal direction="left">
              <SectionLabel number="01">
                THE COLLABORATIVE EXPERIENCE
              </SectionLabel>

              <h2>
                Different minds.
                <br />
                <em>One direction.</em>
              </h2>
            </Reveal>

            <Reveal direction="right" delay={0.12}>
              <p>
                Great work rarely happens in isolation.
                SyncSpace is designed to bring people,
                ideas and knowledge into one shared
                experience — without getting in the
                way of creativity.
              </p>
            </Reveal>
          </div>

          <div className="sx-product-grid">

            <Reveal direction="left">
              <article className="sx-story-card sx-story-main">
                <span className="sx-card-label">
                  01 / CREATE TOGETHER
                </span>

                <h3>One document. Many great minds.</h3>

                <p>
                  Bring different perspectives into the same
                  space and turn shared thinking into
                  meaningful work.
                </p>

                <div className="sx-collaboration-art">
                  <div className="sx-art-paper">
                    <small>PROJECT BRIEF</small>
                    <h3>Ideas in motion.</h3>
                    <div className="sx-art-line" />
                    <div className="sx-art-line short" />
                    <div className="sx-art-highlight">
                      Good ideas grow together.
                    </div>
                    <div className="sx-art-line" />
                  </div>

                  <div className="sx-art-comment">
                    <span className="sx-avatar peach">M</span>
                    <div>
                      <strong>Maya</strong>
                      <small>Love this direction!</small>
                    </div>
                  </div>

                  <div className="sx-story-cursor">
                    <MousePointer2 size={22} fill="currentColor" />
                    <span>Alex</span>
                  </div>
                </div>
              </article>
            </Reveal>

            <Reveal direction="right" delay={0.15}>
              <article className="sx-story-card sx-story-side">
                <span className="sx-card-label">
                  02 / STAY CONNECTED
                </span>

                <h3>Less searching. More creating.</h3>

                <p>
                  Keep your team's knowledge, documents
                  and decisions in one organized workspace.
                </p>

                <div className="sx-folder-art">
                  {[
                    ["Project documents", "4 documents"],
                    ["Team knowledge", "6 documents"],
                    ["Creative ideas", "3 documents"],
                  ].map(([name, count]) => (
                    <div className="sx-folder-row" key={name}>
                      <span className="sx-folder-icon">
                        <FolderOpen size={23} />
                      </span>
                      <div>
                        <strong>{name}</strong>
                        <small>{count}</small>
                      </div>
                      <ChevronRight size={18} />
                    </div>
                  ))}
                </div>
              </article>
            </Reveal>
          </div>
        </div>
      </section>

      {/* SECTION 03 — FEATURES */}

      <section id="features" className="sx-features-section">
        <div className="sx-container">

          <Reveal>
            <div className="sx-centered-intro">
              <SectionLabel number="02">
                THOUGHTFULLY CONNECTED
              </SectionLabel>

              <h2>
                Less friction.
                <br />
                <em>More possibility.</em>
              </h2>

              <p>
                Everything you need to move from a
                thought to a finished document.
                Powerful tools, beautifully connected.
              </p>
            </div>
          </Reveal>

          <div className="sx-feature-grid">
            {features.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <Reveal
                  key={feature.title}
                  direction={index % 2 === 0 ? "left" : "right"}
                  delay={(index % 2) * 0.12}
                >
                  <article
                    className={`sx-feature-card ${feature.theme}`}
                  >
                    <div className="sx-feature-top">
                      <span className="sx-feature-icon">
                        <Icon size={27} />
                      </span>

                      <span>
                        0{index + 1} / FEATURE
                      </span>
                    </div>

                    <small>{feature.label}</small>

                    <h3>{feature.title}</h3>

                    <p>{feature.description}</p>

                    <FeatureArtwork type={feature.type} />
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 04 — USE CASES */}

      <section id="use-cases" className="sx-cases-section">
        <div className="sx-container">

          <Reveal>
            <div className="sx-centered-intro">
              <SectionLabel number="03">
                MADE FOR YOUR WORKFLOW
              </SectionLabel>

              <h2>
                Different ways to work.
                <br />
                <em>One shared space.</em>
              </h2>

              <p>
                From university assignments to product
                development, make SyncSpace work
                the way you do.
              </p>
            </div>
          </Reveal>

          <Reveal direction="up">
            <div className="sx-case-tabs">
              {useCases.map((item, index) => {
                const Icon = item.icon;

                return (
                  <button
                    key={item.name}
                    className={activeCase === index ? "active" : ""}
                    aria-pressed={activeCase === index}
                    onClick={() => setActiveCase(index)}
                  >
                    <Icon size={20} />
                    {item.name}
                  </button>
                );
              })}
            </div>
          </Reveal>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeCase}
              className={`sx-case-panel ${currentCase.theme}`}
              initial={
                reduceMotion
                  ? false
                  : { opacity: 0, y: 15 }
              }
              animate={{ opacity: 1, y: 0 }}
              exit={
                reduceMotion
                  ? { opacity: 1 }
                  : { opacity: 0, y: -10 }
              }
              transition={{
                duration: reduceMotion ? 0 : 0.4,
              }}
            >
              <div className="sx-case-copy">
                <span className="sx-case-icon">
                  <CaseIcon size={30} />
                </span>

                <small>
                  BUILT FOR {currentCase.name.toUpperCase()}
                </small>

                <h3>{currentCase.title}</h3>
                <p>{currentCase.description}</p>

                <Link to="/register" className="sx-case-link">
                  Make it your workspace
                  <ArrowUpRight size={19} />
                </Link>
              </div>

              <div className="sx-case-art">
                <div className="sx-case-window">
                  <div className="sx-case-window-top">
                    <span className="sx-studio-icon">S</span>
                    <div>
                      <strong>{currentCase.name}</strong>
                      <small>Shared workspace</small>
                    </div>
                  </div>

                  <div className="sx-case-files">
                    {currentCase.documents.map((name, index) => (
                      <motion.div
                        key={name}
                        className="sx-case-file"
                        initial={
                          reduceMotion
                            ? false
                            : { opacity: 0, x: 20 }
                        }
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          delay: reduceMotion
                            ? 0
                            : 0.12 + index * 0.1,
                        }}
                      >
                        <span>
                          <FileText size={22} />
                        </span>
                        <div>
                          <strong>{name}</strong>
                          <small>Workspace document</small>
                        </div>
                        <ArrowUpRight size={17} />
                      </motion.div>
                    ))}
                  </div>

                  <div className="sx-case-window-footer">
                    <div className="sx-avatars">
                      <span className="sx-avatar olive">A</span>
                      <span className="sx-avatar peach">M</span>
                      <span className="sx-avatar lilac">S</span>
                    </div>
                    <small>Ideas, beautifully organized.</small>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* SECTION 05 — GET STARTED */}

      <section className="sx-closing">
        <div className="sx-closing-pattern" />

        <div className="sx-container">
          <Reveal direction="scale">
            <div className="sx-closing-symbol">
              <Sparkles size={36} strokeWidth={1.5} />
            </div>
          </Reveal>

          <Reveal>
            <SectionLabel number="04">
              YOUR NEXT CHAPTER
            </SectionLabel>

            <h2>
              Make space for
              <br />
              <em>something better.</em>
            </h2>

            <p>
              Bring your ideas, documents and people
              together. Your next great project starts
              with a little space to think.
            </p>
          </Reveal>

          <Reveal delay={0.15}>
            <div className="sx-closing-steps">
              {[
                ["01", "Create your space"],
                ["02", "Bring ideas to life"],
                ["03", "Build together"],
              ].map(([number, title]) => (
                <div key={number}>
                  <span>{number}</span>
                  {title}
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.2}>
            <PrimaryButton>
              Get started with SyncSpace
            </PrimaryButton>

            <div className="sx-closing-note">
              Your ideas. Your people. Your workspace.
            </div>
          </Reveal>
        </div>
      </section>

      {/* FOOTER */}

      <footer className="sx-footer">
        <div className="sx-container">

          <div className="sx-footer-main">
            <div>
              <Brand />
              <p>
                A little more space for great ideas.
                <br />
                Designed for working together.
              </p>
            </div>

            <div className="sx-footer-links">
              <h4>Explore</h4>
              <a href="#product">Product</a>
              <a href="#features">Features</a>
              <a href="#use-cases">Use cases</a>
            </div>

            <div className="sx-footer-links">
              <h4>Workspace</h4>
              <Link to="/login">Log in</Link>
              <Link to="/register">Create an account</Link>
            </div>
          </div>

          <div className="sx-footer-bottom">
            <span>
              © {new Date().getFullYear()} SyncSpace.
            </span>

            <span>
              <Globe2 size={15} />
              Made for collective thinking.
            </span>

            <a href="#home">
              Back to top
              <ArrowUpRight size={16} />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
