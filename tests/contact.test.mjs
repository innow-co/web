import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeMessage, makeConfirmation } from '../lib/contact-message.mjs';

test('routes a valid request to Innow with the visitor as reply-to', () => {
  const message = makeMessage({ organization: 'Example', email: 'person@example.com', course: 'Secure Coding', learners: '20', expectation: 'Bootcamp', details: 'อยากได้ต้นแบบ' });
  assert.deepEqual(message.Destination.ToAddresses, ['ask@innow.co.th']);
  assert.deepEqual(message.ReplyToAddresses, ['person@example.com']);
  assert.match(message.Content.Simple.Body.Text.Data, /Example/);
  assert.match(message.Content.Simple.Body.Text.Data, /Bootcamp/);
  assert.match(message.Content.Simple.Body.Text.Data, /อยากได้ต้นแบบ/);
});

test('rejects header injection and invalid quantities', () => {
  assert.throws(() => makeMessage({ organization: 'X', email: 'a@example.com\nBcc:x@y.com', course: 'Secure Coding', learners: '1' }));
  assert.throws(() => makeMessage({ organization: 'X', email: 'a@example.com', course: 'Secure Coding', learners: '0' }));
});

test('tags the notification with the innow-web configuration set', () => {
  const message = makeMessage({ organization: 'Example', email: 'person@example.com', course: 'Secure Coding', learners: '20', expectation: 'Bootcamp' });
  assert.equal(message.ConfigurationSetName, 'innow-web');
});

test('confirms receipt to the visitor without echoing their free text', () => {
  const input = { organization: 'Spam https://evil.example', email: 'person@example.com', course: 'Buy now https://evil.example', learners: '20', expectation: 'Click https://evil.example', details: 'https://evil.example' };
  const confirmation = makeConfirmation(input);
  assert.equal(confirmation.FromEmailAddress, 'ask@innow.co.th');
  assert.deepEqual(confirmation.Destination.ToAddresses, ['person@example.com']);
  assert.deepEqual(confirmation.ReplyToAddresses, ['ask@innow.co.th']);
  assert.equal(confirmation.ConfigurationSetName, 'innow-web');
  const text = confirmation.Content.Simple.Subject.Data + confirmation.Content.Simple.Body.Text.Data;
  assert.doesNotMatch(text, /evil\.example|Spam|Buy now|Click/);
  assert.match(text, /20 คน/);
});

test('refuses to confirm an invalid request', () => {
  assert.throws(() => makeConfirmation({ organization: 'X', email: 'not-an-email', course: 'C', learners: '1', expectation: 'E' }));
});
