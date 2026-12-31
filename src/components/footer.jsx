import React from "react";
import { useSelector } from "react-redux";
import { selectAreProgramsLoading } from "../features/ui/loading_slice";
import { selectAllPrograms } from "../features/entities/programs_slice";
import '../../assets/stylesheets/main.scss';

const Footer = () => {
    const areProgramsLoading = useSelector(selectAreProgramsLoading);
    const programs = useSelector(selectAllPrograms);
    const programsCount = Array.isArray(programs)
        ? programs.length
        : Object.keys(programs || {}).length;

    if (areProgramsLoading || programsCount === 0) {
        return null;
    }

    return (
        <footer className="footer">
            <p className="footer__heading">
                Questions? Built as a full-stack portfolio project.
            </p>

            <ul className="footer__links">
                <li>
                    <a
                        href="https://github.com"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        GitHub
                    </a>
                </li>
                <li>
                    <a
                        href="https://linkedin.com"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        LinkedIn
                    </a>
                </li>
                <li>
                    <a
                        href="https://github.com"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        Source Code
                    </a>
                </li>
            </ul>

            <div className="footer__badge">Portfolio Demo</div>
            <p className="footer__copyright">© 2026 Animeflix · Not affiliated with Netflix</p>
        </footer>
    );
};

export default Footer;
