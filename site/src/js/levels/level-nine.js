export default [{
  id:'post',title:'Tell someone what you fixed',
  intro:'A LinkedIn post can help teammates and employers see how you solve problems. A link to your PR lets them check the actual change and the tests you ran.',
  context:'Practice here',
  actions:[
    ['Sharing is optional. You don’t need an account here. Compare “I contributed!” with this specific practice example. A portfolio note works too.','“The C program printed Word. I added the missing l and ran it again. It printed Hello, World! I opened a PR. github.com/team/hello/pull/18”'],
    ['Think about your own fix. What changed? How did you check it?','Opened means you sent the fix. Merged means the team added it. Check the PR before sharing its link.']
  ],
  hint:'If the PR is still open, say you opened it.',
  checks:[['The team is still looking at your fix. Which post is true?',[
    'The team merged my fix!',
    'I fixed a typo, ran Hello World and opened a PR. github.com/team/hello/pull/18'
  ],1,'Opening a PR gives the team a chance to look at your work.']]
}];
