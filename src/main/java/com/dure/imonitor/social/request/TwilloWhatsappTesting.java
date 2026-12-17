package com.dure.imonitor.social.request;

import com.twilio.Twilio;
import com.twilio.rest.api.v2010.account.Message;

public class TwilloWhatsappTesting {

		// Find your Account Sid and Token at twilio.com/console
	    // and set the environment variables. See http://twil.io/secure
	    public static final String ACCOUNT_SID = "ACa15eb511c6e2ec818320338b02631aaa";
	    public static final String AUTH_TOKEN = "8a23967076ba82e6ead2e4784b06531d";

	    public static void main(String[] args) {
	        Twilio.init(ACCOUNT_SID, AUTH_TOKEN);
	        Message message = Message.creator(
	                new com.twilio.type.PhoneNumber("whatsapp:+917738492127"),
	                new com.twilio.type.PhoneNumber("whatsapp:+14155238886"), ///
	                "Hello there!")
	            .create();

	        System.out.println(message.getSid());
	    }
	
}
