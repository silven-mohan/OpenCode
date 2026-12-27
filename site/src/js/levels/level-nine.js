import { portfolioLevel } from '../components/portfolio.js';

const levelNine=portfolioLevel(9,[
  ['Share your first contribution',
   '<strong>LinkedIn</strong> is a place to show your work and meet people in your field. In a short post, say what went wrong, how you fixed it and what you tested. Add a link to your pull request.']
],()=>'<div class="post-example"><strong>Example LinkedIn post</strong><p>I opened my first pull request! A broken link in the README blocked the setup guide. I fixed the link and clicked it to check that the guide opens.</p></div>',[[
  ['Your fix passed the checks.','What would help someone understand your work?',
    ['A list of tools I use','The bug, my fix and a link to the PR','Only the name of the project'],
    'The bug, my fix and a link to the PR']
]],'LinkedIn');

export { levelNine };
