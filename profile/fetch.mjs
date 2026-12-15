import {readFileSync, mkdirSync, writeFileSync} from 'node:fs';
const config=JSON.parse(readFileSync(new URL('config.json',import.meta.url)));
const token=process.env.GITHUB_TOKEN;
if(!token){console.log('No token; keeping existing data if available.');process.exit(0)}
const query=`query($login:String!,$cursor:String){user(login:$login){avatarUrl contributionsCollection{totalCommitContributions totalPullRequestContributions totalIssueContributions contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}} repositories(first:50,after:$cursor,ownerAffiliations:OWNER,privacy:PUBLIC,isFork:false){totalCount pageInfo{hasNextPage endCursor} nodes{stargazerCount languages(first:100){edges{size node{name}}}}}}}`;
let cursor=null, user, stars=0, languages={};
do {
 const response=await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json','User-Agent':'profile-cards'},body:JSON.stringify({query,variables:{login:config.username,cursor}})});
 const result=await response.json();
 if(!response.ok||result.errors||!result.data?.user)throw Error(JSON.stringify(result.errors??response.status));
 user=result.data.user;
 for(const repo of user.repositories.nodes){stars+=repo.stargazerCount;for(const edge of repo.languages.edges)languages[edge.node.name]=(languages[edge.node.name]??0)+edge.size;}
 cursor=user.repositories.pageInfo.hasNextPage?user.repositories.pageInfo.endCursor:null;
}while(cursor);
const c=user.contributionsCollection;
const data={commits:c.totalCommitContributions,prs:c.totalPullRequestContributions,issues:c.totalIssueContributions,stars,repos:user.repositories.totalCount,languages,calendar:c.contributionCalendar,avatarUrl:user.avatarUrl};
mkdirSync(new URL('data/',import.meta.url),{recursive:true});writeFileSync(new URL('data/github.json',import.meta.url),JSON.stringify(data,null,2));
