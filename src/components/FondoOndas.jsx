function FondoOndas() {
    return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            <svg
                className="absolute top-0 right-0 h-[65%] w-[85%] text-[#dce5f4] sm:w-[65%]"
                viewBox="0 0 1000 700"
                fill="none"
                preserveAspectRatio="xMaxYMin slice"
            >
                <path
                    d="M240 -100C-80 200 520 150 450 410S700 770 1100 520"
                    stroke="currentColor"
                    strokeWidth="1"
                />
                <path
                    d="M290 -100C-30 200 570 150 500 410S750 770 1150 520"
                    stroke="currentColor"
                    strokeWidth="1"
                />
                <path
                    d="M340 -100C20 200 620 150 550 410S800 770 1200 520"
                    stroke="currentColor"
                    strokeWidth="1"
                />
                <path
                    d="M390 -100C70 200 670 150 600 410S850 770 1250 520"
                    stroke="currentColor"
                    strokeWidth="1"
                />
                <path
                    d="M440 -100C120 200 720 150 650 410S900 770 1300 520"
                    stroke="currentColor"
                    strokeWidth="1"
                />
            </svg>
            <svg
                className="absolute bottom-0 left-0 h-[34%] min-h-48 w-full sm:h-[46%]"
                viewBox="0 0 1600 600"
                fill="none"
                preserveAspectRatio="none"
            >
                <defs>
                    <linearGradient
                        id="onda-clara"
                        x1="0"
                        y1="200"
                        x2="1200"
                        y2="600"
                        gradientUnits="userSpaceOnUse"
                    >
                        <stop stopColor="#dbeafe" />
                        <stop offset="1" stopColor="#eff6ff" />
                    </linearGradient>
                    <linearGradient
                        id="onda-oscura"
                        x1="0"
                        y1="100"
                        x2="1500"
                        y2="650"
                        gradientUnits="userSpaceOnUse"
                    >
                        <stop stopColor="#1e3a8a" />
                        <stop offset="1" stopColor="#3b82f6" />
                    </linearGradient>
                </defs>
                <path
                    d="M0 20C300 20 360 420 750 430C1140 440 1310 220 1600 285V600H0Z"
                    fill="url(#onda-clara)"
                />
                <path
                    d="M0 95C275 100 330 470 730 490C1120 510 1340 320 1600 365V600H0Z"
                    fill="#93b8f2"
                    fillOpacity="0.5"
                />
                <path
                    d="M0 160C260 175 325 515 740 540C1130 565 1330 410 1600 430V600H0Z"
                    fill="url(#onda-oscura)"
                />
                <path
                    d="M0 205C260 225 340 545 740 568C1130 590 1350 460 1600 475"
                    stroke="white"
                    strokeOpacity="0.12"
                />
                <path
                    d="M0 245C255 270 350 570 740 595C1140 620 1360 505 1600 515"
                    stroke="white"
                    strokeOpacity="0.1"
                />
            </svg>
        </div>
    )
}

export default FondoOndas
