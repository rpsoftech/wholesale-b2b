import React from "react";
import HeadOfficeLocation from "./HeadOfficeLocation";
import ContactForm from "./ContactForm";

const Contact = () => {
  return (
    <>
      <section className="text-center pt-5  sm:pt-10 pb-5">
        <h2 className="text-2xl md:text-2xl font-medium mb-2">Contact Us</h2>
        <ContactForm />
        <HeadOfficeLocation />
      </section>
    </>
  );
};

export default Contact;
