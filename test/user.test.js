const chai = require('chai');
const chaiHttp = require('chai-http');
const server = require('../server'); // เรียกใช้ server ของเรา
const expect = chai.expect;

chai.use(chaiHttp);

describe('Integration Tests for User API', () => {

    // 🟢 IT-1: ดึงข้อมูลผู้ใช้ทั้งหมด
    it('IT-1: ดึงข้อมูลผู้ใช้ทั้งหมด (GET /users) Status 200 และไม่มีรหัสผ่าน', (done) => {
        chai.request(server)
            .get('/users')
            .end((err, res) => {
                expect(res).to.have.status(200);
                expect(res.body).to.be.an('array');
                expect(res.body.length).to.be.at.least(3); // ต้องมีอย่างน้อย 3 รายการ
                expect(res.body[0]).to.not.have.property('userPassword'); // ต้องไม่ส่งรหัสผ่านมา
                done();
            });
    });

    // 🟢 IT-2: เพิ่มผู้ใช้ใหม่สำเร็จ
    it('IT-2: เพิ่มผู้ใช้ใหม่สำเร็จ (POST /users/signup) Status 201', (done) => {
        chai.request(server)
            .post('/users/signup')
            .send({
                userEmail: "new_student@gmail.com",
                userPassword: "password123",
                userFirstName: "นักศึกษา",
                userLastName: "ใหม่",
                userTel: "0811112222",
                dateOfBirth: "2005-08-15"
            })
            .end((err, res) => {
                expect(res).to.have.status(201);
                expect(res.body).to.have.property('message').eql('Created');
                done();
            });
    });

    // 🔴 IT-3: เพิ่มผู้ใช้ล้มเหลว (Email ซ้ำ)
    it('IT-3: เพิ่มผู้ใช้ล้มเหลว Email ซ้ำ (POST /users/signup) Status 409', (done) => {
        chai.request(server)
            .post('/users/signup')
            .send({
                userEmail: "daranporn@gmail.com", // อีเมลนี้มีในฐานข้อมูลแล้ว
                userPassword: "password123",
                userFirstName: "Copy",
                userLastName: "Cat",
                userTel: "0891234567",
                dateOfBirth: "2012-05-26"
            })
            .end((err, res) => {
                expect(res).to.have.status(409);
                expect(res.body).to.have.property('message').eql('Email นี้มีอยู่ในระบบแล้ว');
                done();
            });
    });

    // 🔴 IT-4: เพิ่มผู้ใช้ล้มเหลว (ข้อมูลไม่ครบ)
    it('IT-4: เพิ่มผู้ใช้ล้มเหลว ข้อมูลไม่ครบ (POST /users/signup) Status 400', (done) => {
        chai.request(server)
            .post('/users/signup')
            .send({
                userEmail: "fail_student@gmail.com"
                // จงใจไม่ส่งข้อมูลอื่นๆ มาเพื่อเทส
            })
            .end((err, res) => {
                expect(res).to.have.status(400);
                expect(res.body).to.have.property('message');
                done();
            });
    });

});