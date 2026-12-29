// Single outlined question mark from Ethan Nakache’s Sprat at width 181, weight 27.
const questionMark = "M490 169Q422 169 376 190Q331 211 331 248Q331 280 363 303Q395 326 441 341Q488 357 568 378Q657 401 709 420Q762 438 799 466Q836 494 836 534Q836 587 785 624Q733 661 655 679Q577 698 498 698Q385 698 304 676Q223 655 168 605Q112 555 85 470H75L107 637Q182 676 283 695Q384 715 490 715Q585 715 677 697Q769 679 831 639Q894 598 894 534Q894 484 849 449Q804 414 742 393Q680 373 579 349Q507 331 465 318Q424 306 396 289Q369 271 369 248Q369 229 390 215Q411 201 440 193Q469 186 491 186Q544 186 580 202Q616 218 618 256H635Q635 214 596 192Q556 169 490 169ZM489 -15Q473 -15 461 -5Q449 5 449 21Q449 37 461 47Q473 56 489 56Q507 56 518 47Q530 37 530 21Q530 5 518 -5Q507 -15 489 -15Z";

export function CoverTitle({ children }) {
  return (
    <span className="wide-title">
      what happened to having{" "}
      <svg className="wide-line" viewBox={children ? "-18 -18 761 100" : "0 -18 743 100"}
        role="img" aria-label="cool sites?" fill="currentColor">
        {children ?? <text y="72" textLength="643" lengthAdjust="spacingAndGlyphs">cool sites</text>}
        <path transform="translate(650 72) scale(.1 -.1)" d={questionMark}><title>?</title></path>
      </svg>
    </span>
  );
}
