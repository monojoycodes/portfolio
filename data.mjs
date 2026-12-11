export const github = 'https://github.com/monojoycodes';
export const projects = [
  {slug:'skyboard',name:'SkyBoard',category:'Backend engineering',stack:'React · Express · MongoDB',outcome:'Airline teams update departures through one API that also serves passenger displays.',repo:'flight-status-system',steps:[
    ['Update','Airline operators submit schedule changes through authenticated flight endpoints.'],
    ['Authorize','Role and ownership checks govern edits, while public flight listings support filters and pagination.'],
    ['Record','MongoDB stores the schedule and the API records an audit trail of changes.']
  ]},
  {slug:'camp-fire',name:'Camp Fire',category:'Authentication',stack:'Node.js · Express · Mongoose',outcome:'An authentication API for account registration, verified email, token renewal and password recovery.',repo:'camp-fire',steps:[
    ['Identity','Authentication controllers and middleware handle account access.'],
    ['Verification','Email verification and resend endpoints support the account activation flow.'],
    ['Recovery','Password reset and token refresh routes handle recovery and ongoing sessions.']
  ]},
  {slug:'rag-assistant',name:'Multi-Query RAG System',category:'Information retrieval',stack:'Python · Chroma · Gemini',outcome:'Readers can ask questions about a PDF and get answers grounded in retrieved passages.',repo:'Multi-query-RAG-system',steps:[
    ['Index','The pipeline splits a PDF into chunks and indexes their representations in Chroma.'],
    ['Retrieve','Multiple formulations of a question retrieve relevant passages from the document.'],
    ['Answer','The assistant uses the retrieved context to answer through a web interface or the terminal.']
  ]},
  {slug:'genomedl',name:'GenomeDL',category:'Deep learning',stack:'Python · PyTorch · ESM-2',outcome:'A research model combines three forms of evidence to score variants in hereditary cancer genes.',repo:'Deep-Learning-project',steps:[
    ['Represent','Structural features, syndrome embeddings and protein representations describe each variant.'],
    ['Fuse','FusionResNet integrates these inputs into a single model prediction.'],
    ['Calibrate','Platt calibration maps the prediction to a pathogenicity score.']
  ]}
];

