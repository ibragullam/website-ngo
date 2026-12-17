// Auth.js uses credentials only. Its optional Nodemailer peer has a different major.
declare module "recruitment-smtp" {
  import nodemailer from "nodemailer";
  export = nodemailer;
}
