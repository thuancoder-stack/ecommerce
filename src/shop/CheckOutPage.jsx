import React, { useState, useContext } from 'react';
import { Modal, Button } from 'react-bootstrap';
import '../components/modal.css';
import { useNavigate } from 'react-router-dom';

// FIREBASE
import { db } from '../firebase/firebase.config';
import { collection, addDoc } from 'firebase/firestore';

// CONTEXT
import { AuthContext } from '../contexts/AuthProvider';
import { CartContext } from '../contexts/CartContext';

const CheckOutPage = () => {
    const [show, setShow] = useState(false);
    const [activeTab, setActiveTab] = useState('visa');
    const [showCardNumber, setShowCardNumber] = useState(false);

    const navigate = useNavigate();

    const { user } = useContext(AuthContext);
    const { cartItems, cartTotal, clearCart } = useContext(CartContext);

    const handleOrderConfirm = async () => {
        if (!user) {
            alert('Please login before checking out!');
            return navigate('/login');
        }

        if (cartItems.length === 0) {
            alert('Your cart is empty!');
            return;
        }

        try {
            // ===== SAVE ORDER TO FIRESTORE =====
                            if (user?.isBlocked) {
                return (
                    <div className="alert alert-danger text-center">
                    Your account has been blocked. Please contact support.
                    </div>
                );
                }

            await addDoc(collection(db, 'orders'), {
                userId: user.uid,
                userEmail: user.email,
                date: new Date().toLocaleString(),
                total: cartTotal,
                
                status: 'Processing',
                items: cartItems,
                paymentMethod: activeTab,
                statusTimeline: {
                placed: new Date().toLocaleString(),
                processing: null,
                shipping: null,
                delivered: null,
            }
            });

            setTimeout(() => {
                clearCart();
            }, 50);
            // ===== CLEAR CART =====
            clearCart(); // xóa state cart
            localStorage.removeItem('cart'); // xóa localStorage

            // ===== CLOSE MODAL =====
            setShow(false);

            alert('Your order was placed successfully!');

            // ===== GO TO ORDERS PAGE =====
            navigate('/orders');
        } catch (error) {
            console.error('Error creating order:', error);
            alert('Something went wrong. Try again!');
        }
    };

    return (
        <div className="modalCard">
            <Button
                variant="warning"
                className="py-2 text-dark fw-bold"
                onClick={() => setShow(true)}
            >
                Proceed to Checkout
            </Button>

            <Modal
                show={show}
                onHide={() => setShow(false)}
                centered
                animation={false}
            >
                <div className="modal-dialog">
                    <h5 className="px-3 mt-3 mb-3 text-center fw-bold">
                        Select Your Payment Method
                    </h5>

                    <div className="modal-content">
                        <div className="modal-body">
                            
                            {/* PAYMENT TABS */}
                            <div className="d-flex justify-content-center gap-3">
                                <button
                                    className={`payment-tab ${
                                        activeTab === 'visa' ? 'active' : ''
                                    }`}
                                    onClick={() => setActiveTab('visa')}
                                >
                                    <img
                                        src="https://i.postimg.cc/KYw3gqJP/Screenshot-2025-12-03-173604.png"
                                        width="120"
                                        alt="visa"
                                    />
                                </button>

                                <button
                                    className={`payment-tab ${
                                        activeTab === 'paypal' ? 'active' : ''
                                    }`}
                                    onClick={() => setActiveTab('paypal')}
                                >
                                    <img
                                        src="https://i.postimg.cc/1tMKjWNz/Screenshot-2025-12-03-210541.png"
                                        width="120"
                                        alt="paypal"
                                    />
                                </button>
                            </div>

                            <div className="mt-4">
                                {/* VISA FORM */}
                                {activeTab === 'visa' && (
                                    <div className="mx-4">
                                        <div className="text-center">
                                            <h5>Credit Card</h5>
                                        </div>

                                        <div className="form mt-3">
                                            <div className="inputbox">
                                                <input type="text" className="form-control" required />
                                                <span>Cardholder Name</span>
                                            </div>

                                            <div className="inputbox mt-3 position-relative">
                                                <input
                                                    type={showCardNumber ? 'text' : 'password'}
                                                    className="form-control"
                                                    required
                                                />
                                                <span>Card Number</span>

                                                <i
                                                    className={showCardNumber ? 'fa fa-eye-slash' : 'fa fa-eye'}
                                                    onClick={() => setShowCardNumber(!showCardNumber)}
                                                ></i>
                                            </div>

                                            <div className="px-5 pay mt-3">
                                                <button
                                                    className="btn btn-warning w-100 fw-bold"
                                                    onClick={handleOrderConfirm}
                                                >
                                                    Order Now
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* PAYPAL FORM */}
                                {activeTab === 'paypal' && (
                                    <div className="mx-4">
                                        <div className="text-center">
                                            <h5>Paypal Account Info</h5>
                                        </div>

                                        <div className="form mt-3">
                                            <div className="inputbox">
                                                <input type="email" className="form-control" required />
                                                <span>Enter your email</span>
                                            </div>

                                            <div className="inputbox mt-3">
                                                <input type="text" className="form-control" required />
                                                <span>Your Name</span>
                                            </div>

                                            <div className="px-5 pay mt-3">
                                                <button
                                                    className="btn btn-warning w-100 fw-bold"
                                                    onClick={handleOrderConfirm}
                                                >
                                                    Pay with Paypal
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default CheckOutPage;
