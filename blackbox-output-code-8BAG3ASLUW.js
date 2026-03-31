class DeathstareApp {
    constructor() {
        this.password = 'deathstare786';
        this.posts = JSON.parse(localStorage.getItem('deathstarePosts')) || [];
        this.instagramAccount = 'your_instagram_username'; // Replace with your IG username
        
        this.init();
    }

    init() {
        this.bindEvents();
        this.checkPassword();
        this.loadPosts();
        this.loadInstagramFeed();
    }

    bindEvents() {
        // Password
        document.getElementById('unlockBtn').addEventListener('click', () => this.unlock());
        document.getElementById('passwordInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.unlock();
        });

        // Admin
        document.getElementById('adminBtn').addEventListener('click', () => this.toggleAdmin());
        document.getElementById('closeAdmin').addEventListener('click', () => this.toggleAdmin());
        document.getElementById('uploadZone').addEventListener('click', () => this.fileInput.click());
        document.getElementById('fileInput').addEventListener('change', (e) => this.handleFiles(e));
        document.getElementById('postBtn').addEventListener('click', () => this.postContent());

        // Drag & Drop
        const uploadZone = document.getElementById('uploadZone');
        uploadZone.addEventListener('dragover', (e) => this.handleDragOver(e));
        uploadZone.addEventListener('dragleave', (e) => this.handleDragLeave(e));
        uploadZone.addEventListener('drop', (e) => this.handleDrop(e));
    }

    checkPassword() {
        const saved = localStorage.getItem('deathstareUnlocked');
        if (saved === 'true') {
            document.getElementById('passwordModal').classList.add('hidden');
            document.getElementById('mainContent').classList.remove('hidden');
        }
    }

    unlock() {
        const input = document.getElementById('passwordInput').value;
        const errorMsg = document.getElementById('errorMsg');
        
        if (input === this.password) {
            localStorage.setItem('deathstareUnlocked', 'true');
            document.getElementById('passwordModal').classList.add('hidden');
            document.getElementById('mainContent').classList.remove('hidden');
        } else {
            errorMsg.textContent = '❌ Wrong password!';
        }
    }

    toggleAdmin() {
        const adminPanel = document.getElementById('adminPanel');
        adminPanel.classList.toggle('hidden');
    }

    loadPosts() {
        const grid = document.getElementById('postsGrid');
        grid.innerHTML = '';

        this.posts.forEach((post, index) => {
            const postEl = this.createPostElement(post, index);
            grid.appendChild(postEl);
        });

        this.loadManagePosts();
    }

    createPostElement(post, index) {
        const div = document.createElement('div');
        div.className = 'post-item';
        div.innerHTML = `
            ${post.type === 'video' ? 
                `<video class="post-video" controls src="${post.url}" muted></video>` :
                `<img class="post-media" src="${post.url}" alt="Post">`
            }
            <div class="post-content">
                <div class="post-meta">
                    <span><i class="fas fa-clock"></i> ${new Date(post.date).toLocaleString()}</span>
                    <button class="delete-btn" onclick="app.deletePost(${index})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
        return div;
    }

    handleFiles(e) {
        const files = Array.from(e.target.files);
        this.selectedFiles = files;
        this.updatePostButton();
    }

    handleDragOver(e) {
        e.preventDefault();
        e.currentTarget.classList.add('dragover');
    }

    handleDragLeave(e) {
        e.currentTarget.classList.remove('dragover');
    }

    handleDrop(e) {
        e.preventDefault();
        e.currentTarget.classList.remove('dragover');
        this.selectedFiles = Array.from(e.dataTransfer.files);
        this.updatePostButton();
        document.getElementById('fileInput').files = e.dataTransfer.files;
    }

    updatePostButton() {
        const btn = document.getElementById('postBtn');
        btn.classList.toggle('disabled', !this.selectedFiles || this.selectedFiles.length === 0);
        btn.textContent = `Post ${this.selectedFiles ? this.selectedFiles.length : 0} file(s)`;
    }

    async postContent() {
        if (!this.selectedFiles) return;

        const postBtn = document.getElementById('postBtn');
        postBtn.disabled = true;
        postBtn.textContent = 'Posting...';

        for (let file of this.selectedFiles) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const post = {
                    id: Date.now() + Math.random(),
                    url: e.target.result,
                    type: file.type.startsWith('video') ? 'video' : 'image',
                    date: new Date().toISOString(),
                    name: file.name
                };
               