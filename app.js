const usernameInput = document.getElementById('username');
const countBtn = document.getElementById('countBtn');
const loading = document.getElementById('loading');
const result = document.getElementById('result');
const error = document.getElementById('error');
const totalStars = document.getElementById('totalStars');
const totalRepos = document.getElementById('totalRepos');
const topRepos = document.getElementById('topRepos');

countBtn.addEventListener('click', fetchStargazers);
usernameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        fetchStargazers();
    }
});

async function fetchStargazers() {
    const username = usernameInput.value.trim();

    if (!username) {
        showError('Please enter a GitHub username');
        return;
    }

    hideAll();
    loading.classList.remove('hidden');

    try {
        let allRepos = [];
        let page = 1;
        const perPage = 100;

        // Fetch all repositories (handle pagination)
        while (true) {
            const response = await fetch(
                `https://api.github.com/users/${username}/repos?per_page=${perPage}&page=${page}`
            );

            if (!response.ok) {
                if (response.status === 404) {
                    throw new Error('User not found');
                } else if (response.status === 403) {
                    throw new Error('API rate limit exceeded. Please try again later.');
                } else {
                    throw new Error('Failed to fetch repositories');
                }
            }

            const repos = await response.json();

            if (repos.length === 0) {
                break;
            }

            allRepos = allRepos.concat(repos);

            if (repos.length < perPage) {
                break;
            }

            page++;
        }

        // Calculate total stars
        const stars = allRepos.reduce((total, repo) => total + repo.stargazers_count, 0);

        // Sort repos by stars and get top 5
        const topReposList = allRepos
            .sort((a, b) => b.stargazers_count - a.stargazers_count)
            .slice(0, 5)
            .filter(repo => repo.stargazers_count > 0);

        displayResults(stars, allRepos.length, topReposList);
    } catch (err) {
        showError(err.message);
    } finally {
        loading.classList.add('hidden');
    }
}

function displayResults(stars, repoCount, topReposList) {
    totalStars.textContent = stars.toLocaleString();
    totalRepos.textContent = repoCount.toLocaleString();

    // Display top repositories
    if (topReposList.length > 0) {
        topRepos.innerHTML = `
            <h3>Top Repositories</h3>
            ${topReposList.map(repo => `
                <div class="repo-item">
                    <a href="${repo.html_url}" target="_blank" class="repo-name">${repo.name}</a>
                    <span class="repo-stars">⭐ ${repo.stargazers_count.toLocaleString()}</span>
                </div>
            `).join('')}
        `;
    } else {
        topRepos.innerHTML = '<p style="color: #666; text-align: center;">No starred repositories</p>';
    }

    result.classList.remove('hidden');
}

function showError(message) {
    error.textContent = message;
    error.classList.remove('hidden');
}

function hideAll() {
    result.classList.add('hidden');
    error.classList.add('hidden');
    loading.classList.add('hidden');
}
