const INNOW = 'ask@innow.co.th';
const CONFIGURATION_SET = 'innow-web';

export function makeMessage(input) {
  const organization = typeof input?.organization === 'string' ? input.organization.trim() : '';
  const email = typeof input?.email === 'string' ? input.email.trim() : '';
  const course = typeof input?.course === 'string' ? input.course.trim() : '';
  const expectation = typeof input?.expectation === 'string' ? input.expectation.trim() : '';
  const details = typeof input?.details === 'string' ? input.details.trim() : '';
  const learners = Number(input?.learners);
  if (!organization || organization.length > 160 || /[\r\n]/.test(organization) ||
      email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !course || course.length > 200 || /[\r\n]/.test(course) ||
      !expectation || expectation.length > 300 || /[\r\n]/.test(expectation) || details.length > 2000 ||
      !Number.isSafeInteger(learners) || learners < 1 || learners > 100000) {
    throw new Error('Invalid form data');
  }
  return {
    FromEmailAddress: INNOW,
    Destination: { ToAddresses: [INNOW] },
    ReplyToAddresses: [email],
    ConfigurationSetName: CONFIGURATION_SET,
    Content: { Simple: {
      Subject: { Data: `ขอใบเสนอราคาอบรม — ${organization}`, Charset: 'UTF-8' },
      Body: { Text: { Data: `ชื่อองค์กร: ${organization}\nอีเมลติดต่อ: ${email}\nหลักสูตรที่สนใจ: ${course}\nรูปแบบและความคาดหวัง: ${expectation}\nรายละเอียดเพิ่มเติม: ${details || '-'}\nจำนวนผู้เรียนโดยประมาณ: ${learners} คน`, Charset: 'UTF-8' } }
    } }
  };
}

// Receipt for the visitor. It repeats none of the visitor's free text, so the form cannot be used
// to send arbitrary content to a third party's address; only the validated learner count is shown.
export function makeConfirmation(input) {
  const notification = makeMessage(input);
  const email = notification.ReplyToAddresses[0];
  const learners = Number(input.learners);
  return {
    FromEmailAddress: INNOW,
    Destination: { ToAddresses: [email] },
    ReplyToAddresses: [INNOW],
    ConfigurationSetName: CONFIGURATION_SET,
    Content: { Simple: {
      Subject: { Data: 'Innow ได้รับคำขอใบเสนอราคาของคุณแล้ว', Charset: 'UTF-8' },
      Body: { Text: { Data: `สวัสดีครับ\n\nขอบคุณที่สนใจหลักสูตรอบรมของ Innow เราได้รับคำขอใบเสนอราคาสำหรับผู้เรียนประมาณ ${learners} คนเรียบร้อยแล้ว ทีมงานจะติดต่อกลับภายใน 1-2 วันทำการ\n\nหากมีข้อมูลเพิ่มเติม ตอบกลับอีเมลนี้หรือเขียนถึง ${INNOW} ได้เลยครับ\n\nหากคุณไม่ได้ส่งคำขอนี้ ไม่ต้องดำเนินการใดๆ\n\nInnow\nhttps://www.innow.co.th`, Charset: 'UTF-8' } }
    } }
  };
}
