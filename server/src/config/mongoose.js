import mongoose from 'mongoose';

// Fail promptly instead of queueing queries while there is no connection.
// Indexes are created explicitly after connecting (see database.js).
mongoose.set('bufferCommands', false);
mongoose.set('autoIndex', false);
mongoose.set('autoCreate', false);

// Fallback texts. Request validation normally answers first, with more specific messages.
const { general, String: text, Number: number } = mongoose.Error.messages;
general.default = 'Der Wert ist ungültig';
general.required = 'Dieses Feld ist erforderlich';
text.enum = 'Dieser Wert ist nicht zulässig';
text.match = 'Das Format ist ungültig';
text.minlength = 'Der Text ist zu kurz';
text.maxlength = 'Der Text ist zu lang';
number.min = 'Der Wert ist zu klein';
number.max = 'Der Wert ist zu groß';

export default mongoose;
