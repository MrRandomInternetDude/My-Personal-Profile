export const stops = [
  {id:'garage',name:'Platform Garage',label:'EXPERIENCE',color:'#35ecf2',x:0,z:32,meta:'DTCC · January 2023–Present',title:'Platform Engineering Senior Associate',summary:'I build infrastructure, release, and security automation for regulated financial services. My focus is making repeatable engineering work easier to run, check, and hand off.',tags:['Platform engineering','DevSecOps','Financial services']},
  {id:'agent',name:'Agent Alley',label:'AGENTIC AI',color:'#ff68c7',x:32,z:0,meta:'Agentic AI engineering',title:'From prototypes to useful agents',summary:'I use Amazon Bedrock AgentCore, Python, and Kiro to build and test specialized AI tools. My work spans tool integration, developer guidance, and spec-driven delivery.',tags:['Amazon Bedrock AgentCore','AWS Lambda','Python','Kiro']},
  {id:'security',name:'Security Checkpoint',label:'SECURE RELEASES',color:'#ffd374',x:0,z:-56,meta:'DevSecOps & governance',title:'Safer releases, by design',summary:'I bring security and quality checks into the development workflow. That includes signed artifacts, automated validation, and clear human approval before sensitive changes.',tags:['CI/CD','Code signing','Quality gates','Change control']},
  {id:'cloud',name:'Cloud Yard',label:'CLOUD & IaC',color:'#8fa4ff',x:-32,z:-32,meta:'Infrastructure engineering',title:'Infrastructure as code',summary:'I use Chef, Ansible, Terraform, Jenkins, and AWS to turn manual infrastructure and release tasks into repeatable, testable workflows.',tags:['AWS','Terraform','Chef Infra','Ansible','Jenkins']},
  {id:'systems',name:'Systems District',label:'MODERNIZATION',color:'#8cf7b6',x:-64,z:0,meta:'Full-stack & platform tooling',title:'Modernizing how teams operate',summary:'I’ve built Angular interfaces and Python services for internal engineering teams, and helped move legacy workloads to more maintainable automation.',tags:['Angular','TypeScript','Python','Kubernetes']},
  {id:'training',name:'Training Overlook',label:'AWS TRAINING',color:'#e2a4ff',x:32,z:32,meta:'AWS Skill Builder · March 2026',title:'Building Production-Ready AI Agents with Amazon Bedrock AgentCore',summary:'Completed the AWS Skill Builder course on building production-ready agents with Amazon Bedrock AgentCore.',tags:['Course completion','AWS Skill Builder']},
  {id:'github',name:'GitHub Pit Stop',label:'GITHUB ACHIEVEMENT',color:'#fff4a3',x:0,z:-32,meta:'GitHub Achievement · 2020',title:'Arctic Code Vault Contributor',summary:'GitHub recognized my contributions to repositories included in the 2020 GitHub Archive Program.',tags:['Open source','GitHub Archive Program'],links:[{label:'View achievement on GitHub',href:'https://github.com/MrRandomInternetDude?achievement=arctic-code-vault-contributor&tab=achievements'},{label:'Browse my public repositories',href:'https://github.com/MrRandomInternetDude?tab=repositories'}]},
]
export const byId = Object.fromEntries(stops.map(s=>[s.id,s]))

export function stopForHash(hash){
  if(typeof hash!=='string'||!hash.startsWith('#'))return null
  const id=hash.slice(1)
  return Object.hasOwn(byId,id)?byId[id]:null
}
