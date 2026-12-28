/* Optional AI bridge. Configure OBX_AI_ENDPOINT to a trusted server-side proxy; never put provider API keys in this file. */
window.OBXAI = {
  get configured(){ return typeof window.OBX_AI_ENDPOINT === 'string' && /^https:\/\//i.test(window.OBX_AI_ENDPOINT); },
  async respond(agent, message, context={}){
    if(!this.configured) return null;
    const response = await fetch(window.OBX_AI_ENDPOINT, {
      method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({agent, message, context, site:'obxesion'})
    });
    if(!response.ok) throw new Error(`AI service returned ${response.status}`);
    const data = await response.json();
    if(typeof data.reply !== 'string' || !data.reply.trim()) throw new Error('AI service response did not include a reply.');
    return data.reply.trim();
  }
};
