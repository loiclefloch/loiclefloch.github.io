/**
 * Blogroll Helper
 * @description List the sites linked in the most newsletter issues, most linked first.
 * Settings (threshold, names, ignored domains) are in source/_data/blogroll.yml.
 * @example
 *     <% blogroll().forEach(function (site) { %> ... <% }) %>
 */
hexo.extend.helper.register('blogroll', function () {
    const { min_issues: minIssues = 4, names = {}, ignore = [] } = this.site.data.blogroll || {};
    const newsletter = this.site.categories.findOne({ name: 'newsletter' });
    if (!newsletter) {
        return [];
    }

    const sites = new Map();
    // Oldest first, so that `latest` ends up being the most recent issue.
    newsletter.posts.sort('date', 1).forEach((issue) => {
        const hosts = new Set();
        for (const [, href] of issue.content.matchAll(/href="(https?:\/\/[^"]+)"/g)) {
            if (URL.canParse(href)) {
                hosts.add(new URL(href).hostname);
            }
        }

        // Count issues, not links: ten links in one issue are still one mention.
        const domains = new Map([...hosts].map((host) => [host.replace(/^www\./, ''), host]));
        domains.forEach((host, domain) => {
            const site = sites.get(domain) || { domain, issues: 0 };
            site.url = `https://${host}/`;
            site.issues += 1;
            site.latest = issue;
            sites.set(domain, site);
        });
    });

    return [...sites.values()]
        .filter((site) => site.issues >= minIssues && !ignore.includes(site.domain))
        .map((site) => ({ ...site, name: names[site.domain] || site.domain }))
        .sort((a, b) => b.issues - a.issues || a.name.localeCompare(b.name));
});
