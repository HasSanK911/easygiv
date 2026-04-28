function initUlProgressbars() {
    const progressBars = document.querySelectorAll(
        ".ul-progressbar:not([data-ul-progress-bound])",
    );
    progressBars.forEach((progressBar) => {
        progressBar.dataset.ulProgressBound = "1";
        const targetValue = parseInt(progressBar.getAttribute("data-ul-progress-value"), 10);
        const progressLabel = progressBar.querySelector(".ul-progress-label");
        let currentValue = 0;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const updateProgressBar = () => {
                        if (currentValue < targetValue) {
                            currentValue++;
                            progressBar.style.width = `${currentValue}%`;
                            if (progressLabel) {
                                progressLabel.textContent = `${currentValue}%`;
                            }
                            requestAnimationFrame(updateProgressBar);
                        }
                    };

                    updateProgressBar();
                    observer.unobserve(progressBar);
                }
            });
        });

        observer.observe(progressBar);
    });
}

document.addEventListener("DOMContentLoaded", initUlProgressbars);
window.initUlProgressbars = initUlProgressbars;
